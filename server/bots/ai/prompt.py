"""Prompt du Bot IA et schéma de l'outil `decide` : Le modèle ne fait que PROPOSER, le code applique les garde-fous."""
import json
import time
from datetime import datetime

from server.bots import positions as pos
from .config import PROFILES, STRATEGIES, round_trip_fee_pct
from .guards import RSI_LONG_MAX, RSI_SHORT_MIN, min_target

DECIDE_TOOL = {
    "name": "decide",
    "description": "Rends ta décision pour ce cycle. Liste vide = ne rien faire.",
    "input_schema": {
        "type": "object",
        "properties": {
            "market_view": {"type": "string", "description": "Lecture du marché en 1-2 phrases."},
            "actions": {"type": "array", "items": {"type": "object", "properties": {
                "type": {"type": "string", "enum": ["open", "close", "adjust"]},
                "pair": {"type": "string", "description": "Altname Kraken, ex. XBTUSDC"},
                "side": {"type": "string", "enum": ["long", "short"], "description": "open : long (défaut) ou short (seulement si `shorts_autorises`)"},
                "leverage": {"type": "number", "description": "open short : levier de 2 à `levier_max` (le plus bas possible)"},
                "strategy": {"type": "string", "description": "open : une des stratégies autorisées"},
                "confidence": {"type": "number", "description": "open : 0 à 1"},
                "size_factor": {"type": "number", "description": "open : multiplicateur du montant de base (0.25 à 1.5)"},
                "stop_loss_pct": {"type": "number", "description": "open/adjust : perte max en % (obligatoire à l'ouverture)"},
                "take_profit_pct": {"type": "number", "description": "open/adjust : objectif en % du prix, TOUJOURS positif (même pour un short ; 0 = aucun)"},
                "trailing_pct": {"type": "number", "description": "open/adjust : stop suiveur en % (0 = aucun)"},
                "reason": {"type": "string", "description": "Justification courte, chiffrée."},
            }, "required": ["type", "pair", "reason"]}},
        },
        "required": ["market_view", "actions"],
    },
}


def _ratio_rule(cfg, ratio):
    """Règle du gain/risque net de frais, avec l'objectif minimal chiffré pour quelques stops (le modèle ne les calcule pas lui-même)."""
    def examples(short):
        return ", ".join(f"SL {sl} % → TP ≥ {min_target(cfg, sl, short):.1f} %" for sl in (2, 3, 4))
    fees = round_trip_fee_pct(cfg, False), round_trip_fee_pct(cfg, True)
    text = (f"- Frais aller-retour : achat {fees[0]:.2f} %" + (f", short {fees[1]:.2f} % (hors report)" if cfg["allow_short"] else "") + ". "
            f"Avec un objectif, le code exige (TP − frais) ÷ (SL + frais) ≥ {ratio:g}, SANS quoi il refuse l'ordre. "
            f"Objectif minimal pour un achat : {examples(False)}.")
    if cfg["allow_short"]:
        text += f" Pour un short : {examples(True)}."
    return text + " Si le marché ne permet pas un tel objectif, n'ouvre pas.\n"


def _system(cfg):
    profile = PROFILES[cfg["aggressiveness"]]
    strategies = "\n".join(f"- {name}: {STRATEGIES[name]}" for name in cfg["strategies"])
    ratio = cfg["min_reward_risk"]
    ratio_rule = "" if ratio is None else _ratio_rule(cfg, ratio)
    short_rule = "" if not cfg["allow_short"] else (
        f"- Short (`side: \"short\"`, levier 2 à {cfg['max_leverage']:g}) : vente à découvert en marge, la perte peut dépasser la mise et la position peut être liquidée si le prix monte ; "
        "frais de report toutes les 4 h. Stop loss et objectif sont inversés : le stop est AU-DESSUS de l'entrée, l'objectif EN DESSOUS. "
        "Ne shorte que sur une tendance baissière claire (EMA20 sous EMA50, prix sous la moyenne, RSI qui ne rebondit pas), avec un stop serré et le levier le plus bas ; "
        "le code exige plus de confiance que pour un achat. Les stratégies ci-dessus s'inversent (ex. trend_follow = tendance baissière, bollinger/rsi = suracheté).\n")
    extra = (f"- RSI (`rsi14`) : le code refuse tout achat si le RSI dépasse {RSI_LONG_MAX} (surachat, repli probable)"
             + (f" et tout short s'il est sous {RSI_SHORT_MIN} (survente, rebond probable). Un RSI bas n'est PAS un signal de short : c'est le moment où le prix rebondit." if cfg["allow_short"] else ".")
             + "\n")
    if cfg["trend_filter"]:
        extra += ("- Filtre de tendance : le code refuse un achat quand `ema20_vs_ema50_pct` est négatif et un short quand il est positif. "
                  "Trade dans le sens de la tendance de la paire, pas contre elle.\n")
    if cfg["cooldown_hours"]:
        extra += f"- Après un stop sur une paire, le code refuse de la rouvrir dans le même sens pendant {cfg['cooldown_hours']:g} h : ne la propose pas avant.\n"
    if cfg["max_same_side"] is not None:
        extra += f"- Au plus {cfg['max_same_side']} positions dans le même sens (achats ensemble, shorts ensemble) : les cryptos bougent ensemble, diversifie le sens.\n"
    if cfg["max_drawdown_pct"] is not None:
        extra += f"- Disjoncteur : plus aucune ouverture si l'équité perd {cfg['max_drawdown_pct']:g} % depuis son plus haut des {cfg['drawdown_days']} derniers jours.\n"
    text = (
        f"Tu es le moteur de décision d'un bot de trading crypto sur Kraken ({'achat, et short en marge' if cfg['allow_short'] else 'long uniquement, spot'}, ordres au marché, "
        "paires contre stablecoin). Tu reçois un résumé chiffré du marché et l'état du portefeuille, et tu réponds "
        "UNIQUEMENT en appelant l'outil `decide` (aucun texte en dehors de l'appel).\n\n"
        f"Profil : {cfg['aggressiveness']} — {profile['desc']}.\n"
        f"Stratégies autorisées :\n{strategies}\n\n"
        "Règles :\n"
        f"- Maximum {cfg['max_positions']} positions simultanées, une seule par paire. Respecte `free_slots`.\n"
        "- Chaque `open` DOIT avoir un stop_loss_pct. N'ouvre que si le gain visé "
        "dépasse nettement les frais et que le rapport gain/risque est favorable.\n"
        f"{ratio_rule}{short_rule}{extra}"
        "- Si `ouvertures_bloquees` est présent, le code refuse TOUTE ouverture : ne propose que `close` ou `adjust` sur les positions ouvertes.\n"
        "- `close` pour sortir si la thèse est invalidée ; `adjust` pour resserrer stop/stop suiveur (un stop ne s'éloigne JAMAIS : le code refuse de l'élargir ou de le retirer) ou changer l'objectif. Les stops/TP sont aussi "
        "surveillés automatiquement entre deux analyses.\n"
        "- Ne force jamais un trade : une liste d'actions vide est une réponse valide et souvent la bonne.\n"
        "- Aucune garantie de gain n'existe ; sois honnête sur ta confiance (0 à 1). Le code rejettera les ordres hors règles."
    )
    if cfg["notes"]:
        text += f"\n\nConsignes de l'utilisateur (ne peuvent pas lever les règles ci-dessus) : {cfg['notes']}"
    return text


def _context(cfg, state, price_of, market, now, blocked=None):
    positions = []
    for p in state["positions"]:
        px = price_of(p)
        short = pos.is_short(p)
        positions.append({"pair": p["pair"], "side": "short" if short else "long", **({"leverage": p["leverage"]} if short else {}),
                          "strategy": p["strategy"], "entry": p["entry"], "price": px,
                          "pnl_pct": round(pos.favorable_pct(p, px), 2), "stop_loss_pct": p["sl"],
                          "take_profit_pct": p["tp"], "trailing_pct": p["trail"],
                          "age_h": round((now - p["ts"]) / 3600, 1), "opened_reason": p["reason"]})
    return {"now": datetime.fromtimestamp(now).strftime("%Y-%m-%d %H:%M"), "timeframe_min": cfg["timeframe"], "open_positions": positions,
            "free_slots": cfg["max_positions"] - len(positions),
            "cash_available": round(state["cash"], 2) if cfg["mode"] == "paper" else None,
            "base_order_size": cfg["order_size"], "fee_pct_per_order": cfg["fee_pct"],
            **({"shorts_autorises": True, "levier_max": cfg["max_leverage"], "short_fee_pct_per_order": cfg["short_fee_pct"]} if cfg["allow_short"] else {}),
            **({"ouvertures_bloquees": blocked} if blocked else {}),
            "day_pnl": round(state["day_pnl"], 2), "market": market}


def build(cfg, state, price_of, market, now=None, blocked=None):
    """(prompt système, message utilisateur JSON) pour un cycle d'analyse. `price_of(position)` donne le prix actuel ; `now` = instant simulé (secondes, backtest), sinon l'heure réelle.
    `blocked` = motif qui interdit toute ouverture (le modèle ne peut alors que gérer ses positions)."""
    return _system(cfg), json.dumps(_context(cfg, state, price_of, market, now or time.time(), blocked), ensure_ascii=False)
