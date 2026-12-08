# API HTTP

Toutes les routes sont sous `/api`, répondent en JSON et sont servies par `server/routes/`. Une erreur renvoie `{"error": "message"}` avec un code 4xx.
Si `APP_PASSWORD` est défini, l'accès hors localhost exige une authentification HTTP Basic.

## Système

| Route | Rôle |
|---|---|
| `GET /api/activity` | Bot IA, backtest (en cours ?) et trading manuel : positions ouvertes, ordres en attente, combien en gain / en perte (pastilles du menu, sondé toutes les 4 s). |
| `GET /api/models/<fournisseur>` | Modèles utilisables avec la clé du fournisseur (API `/models`, mémorisée 10 min, modèles non conversationnels écartés). Sans clé ou en échec : quelques exemples, `source: "examples"` et `notice`. |
| `GET /api/connections` | Pour chaque variable d'environnement (clés des fournisseurs de modèles, `KRAKEN_API_KEY`, `KRAKEN_API_SECRET`) : `set` vrai/faux. **Jamais la valeur.** |

## Marché (lecture seule, données publiques Kraken)

| Route | Rôle |
|---|---|
| `GET /api/chart?pair&tf` | Bougies, RSI(14) et repères des trades passés sur la paire (`tf` : 15, 60, 240, 1440). |
| `GET /api/scan?tf` | Tableau Marché : prix, variation 24 h, volume, volatilité, RSI, tendance (écart EMA20 / EMA50, croisement) et %B de Bollinger de chaque paire suivie (cache 60 s). |
| `GET /api/regime` | État du marché : variation médiane des paires suivies sur 14 jours (`hausse` / `baisse` / `range` au-delà de ±10 %), sur 30 jours, bitcoin seul, nombre de paires dans le même sens (cache 10 min). Affiché dans le bandeau du Trading et du Bot IA. |

## Bot IA

| Route | Rôle |
|---|---|
| `GET /api/ai/status` | Réglages, positions, décisions du modèle, appels et tokens du jour, `options.providers` (fournisseurs, modèles d'exemple, clé définie ou non). |
| `POST /api/ai/config` | Enregistre les réglages (modèle, agressivité, 1 à 10 trades en parallèle, budget, limites, `allow_short`, `max_leverage`, `min_reward_risk` : champ vide = sans minimum) et les réglages de stabilité, tous facultatifs (vide = désactivé) : `trend_filter`, `max_same_side`, `max_drawdown_pct`, `drawdown_days`, `temperature`. |
| `POST /api/ai/start` · `/stop` | Démarre / arrête la surveillance et les analyses. |
| `POST /api/ai/analyze` | Lance une analyse tout de suite. |
| `POST /api/ai/liquidate` | Ferme toutes les positions. |
| `POST /api/ai/close-<id>` | Ferme une position. |
| `POST /api/ai/reset` | Remet l'état à zéro. |

## Échanges avec les modèles (fenêtre ouverte en cliquant sur une décision)

Les 60 derniers appels du Bot IA sont gardés dans `data/ai_exchanges.json` (consignes `system`, contexte `user`, réponse, tokens, durée) et survivent au redémarrage ; les propositions du Trading n'y sont pas. Un backtest garde ceux de chaque décision dans l'essai, sans les envoyer avec la liste.

| Route | Rôle |
|---|---|
| `GET /api/exchanges/<id>` | Un échange du Bot IA (`system`, `user`, `response`, `usage`, `error`, modèle, état, durée) ; 404 s'il a été oublié. L'identifiant est le champ `exchange` d'une décision. |
| `GET /api/backtest/<id>/exchange/<n>` | L'échange n° `n` d'un essai (`exchange` d'une décision) ; 404 pour un essai fait avant leur enregistrement. |

## Backtest du Bot IA (page annexe `/backtest`, section « Trading IA » du menu)

Rejoue le modèle et les garde-fous du Bot IA sur les 720 dernières bougies Kraken ; paper uniquement, aucun ordre, l'état du vrai bot n'est jamais touché. Un seul essai à la fois ; les 15 derniers sont gardés dans `ai_backtests.json`.

| Route | Rôle |
|---|---|
| `GET /api/backtest/status` | Essai courant (progression, courbe d'équité, trades, décisions, statistiques), liste résumée des essais gardés, options du formulaire (fournisseurs, paires, durée max par bougie, valeurs du Bot IA). |
| `POST /api/backtest/start` | Lance un essai : `provider`, `model`, `pairs`, `timeframe`, `days`, `interval_min`, `aggressiveness`, `allow_short`, `min_reward_risk`, `max_leverage`, `max_positions` (1 à 10), `order_size`, `budget`, `max_exposure_pct`, `max_daily_loss_pct`, `fee_pct` (long), `short_fee_pct`, `strategies`, `notes`, `max_calls` (facultatif, plafond d'appels), `end` (AAAA-MM-JJ : rejoue une période passée avec les bougies de Binance au lieu des dernières de Kraken ; l'interface propose les 15 marchés de `options.scenarios`, gardés dans `data/scenarios/`) et les réglages de stabilité. Les champs omis viennent des réglages enregistrés du Bot IA, qui ne sont jamais modifiés. Statistiques : rendement et « buy & hold », trades, taux de réussite, drawdown, `peak_pct` (gain maximum atteint en cours d’essai), frais, `max_open` (trades simultanés max), appels, erreurs, refus des garde-fous, tokens. |
| `POST /api/backtest/pause` · `POST /api/backtest/resume` | Met en pause entre deux bougies (l'appel au modèle en cours se termine) ; reprend. Statut `paused`. |
| `POST /api/backtest/cancel` | Annule l'essai en cours (coupe aussi l'appel au modèle). |
| `GET /api/backtest/<id>` · `DELETE /api/backtest/<id>` | Un essai complet ; suppression d'un essai gardé. |

## Trading manuel

| Route | Rôle |
|---|---|
| `GET /api/manual/status?pair=` | Réglages, positions, ordres en attente, journal, cotation (`quote`) de la paire, `llm_ok` (clé du fournisseur choisi définie), `providers`. Le fournisseur et le modèle des propositions sont dans `config` (`provider`, `model`). |
| `POST /api/manual/config` | Réglages (mode, solde paper, montant max, levier max, frais de marge et de report, `allow_live_short`…). |
| `POST /api/manual/order` | Ordre d'ouverture : `side` (`long` par défaut ou `short`), `leverage` (short : 2 à `max_leverage`), `type` marché ou limite (`limit_price`), `size`, `sl_pct` / `tp_pct` / `trail_pct`. Un short exige un stop loss inférieur à la distance de liquidation ; en live il exige aussi `allow_live_short`. En **live**, `confirm: true` est exigé par le serveur. |
| `POST /api/manual/positions/<id>/close` | Fermeture totale ou partielle (`fraction`) : vente d'un long, rachat d'un short. |
| `POST /api/manual/positions/<id>/adjust` | Modifie stop loss / objectif / stop suiveur. |
| `DELETE /api/manual/pending/<id>` | Annule un ordre limite en attente. |
| `POST /api/manual/reset` | Remet l'état à zéro. |
| `POST /api/manual/propose` | Le modèle choisi (config manuelle) propose 0 à 4 presets de trade à prendre maintenant (paire, long ou short, levier, marché/limite, SL, TP, suiveur, justification). **Rien n'est exécuté** : l'interface pré-remplit le ticket. Un appel à la fois, 10 s entre deux demandes ; le montant n'est jamais proposé. |
| `GET /api/manual/propose` | Dernière proposition gardée par le serveur (`result`, null si aucune) : retrouvée après un rechargement de la page. `DELETE` la ferme. |
| `POST /api/manual/propose/cancel` | Interrompt l'analyse en cours (connexion au modèle coupée) ; la demande `POST /propose` répond alors `{cancelled: true}`. `analyzing` dans `/api/manual/status` indique une analyse en cours. |

## Tutoriel

| Route | Rôle |
|---|---|
| `GET /api/learn/progress` | Quiz réussis et épreuves validées. |
| `PUT /api/learn/progress` | Enregistre la progression (entrée nettoyée côté serveur). |
| `POST /api/learn/reset` | Efface la progression. |

Aucune route du tutoriel ne passe d'ordre.

## Interface

`GET /` et tout chemin non-API servent `web/dist` (build de l'interface) ; sans build, une page « Interface non construite ».
