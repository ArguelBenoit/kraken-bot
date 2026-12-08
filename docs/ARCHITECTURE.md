# Architecture

```
navigateur ── React (web/) ── /api/* ──▶ Flask (server/) ──▶ Kraken (public + ordres signés)
                  │                          │         └────▶ modèles : Anthropic, OpenAI et compatibles, Ollama (Bot IA, propositions)
                  └── zustand (état)         └── threads : un par bot, + fichiers JSON d'état dans `data/`
```

Le serveur Python est la **source de vérité** (positions, stops, état) ; l'interface n'est qu'un client qui interroge l'API
toutes les 3 à 4 secondes. Le tutoriel est l'exception : sa simulation tourne dans le navigateur (seule la progression est
enregistrée côté serveur).

## Backend — `server/`

Lancé par `python -m server` (voir `__main__.py`). Découpé par fonction :

| Dossier / fichier | Rôle |
|---|---|
| `settings.py` | Chemins (racine, `data/`, `web/dist`) ; `data_file` y range les fichiers de données et déplace une fois ceux restés à la racine, lecture de `.env`, présence des clés d'API. |
| `app.py` | Fabrique Flask : mot de passe optionnel, enregistrement des routes. |
| `services.py` | Le Bot IA et le trader manuel, instanciés une seule fois et partagés par les routes. |
| `core/` | Utilitaires transverses : `storage` (JSON atomique), `journal` (derniers événements), `cache` (mémoïsation courte), `llm` (appel d'un modèle avec un outil : formats Anthropic, compatible OpenAI et Ollama local, lus en flux), `transport` (flux HTTP, jeton `Cancel` qui coupe la connexion depuis un autre thread, erreurs `LlmError` / `CreditError` / `Cancelled`), `exchanges` (échanges du Bot IA avec son modèle, 60 gardés, ouverts depuis une décision), `models` (liste des modèles d'un fournisseur) et `providers` (fournisseurs, clés, modèles d'exemple), `limits` (bornes). |
| `market/` | `kraken` (client), `indicators` (EMA, RSI), `strategies` (signaux des 6 méthodes, pour le backtest), `pairs` (paires suivies), `prices` (dernier prix en cache), `scan` (tableau Marché), `chart` (bougies + RSI + repères des trades), `snapshot` (résumé chiffré envoyé à Claude). |
| `bots/ai/` | `config`, `prompt` (outil `decide` + prompt), `guards` (garde-fous, fonctions pures), `account` (construction d'une position), `bot`. |
| `backtest_ai/` | Backtest du Bot IA : `data` (720 bougies max ; `history` : périodes passées via Binance, gardées sur le disque ; `scenarios` : les 15 marchés proposés, `fetch` : téléchargement d'avance), `engine` (rejeu : le vrai prompt, les vrais garde-fous, stops sur les bougies, pause entre deux bougies), `stats`, `runner` (un essai à la fois, pause / annulation, 15 essais gardés dans `ai_backtests.json`). Jamais d'ordre ni d'écriture de l'état du bot. |
| `bots/manual.py` | Trading manuel (page d'accueil) : ordres long ou short, marché / limite, stops par position, surveillance. |
| `bots/live.py` | Exécution LIVE du Trading : ordres au marché avec exécution réelle, stop posé chez Kraken, suivi et pose de remplacement. Jamais exécuté en réel. |
| `bots/positions.py` | Calculs purs d'une position selon son sens (stops, liquidation, gains, frais de report) : voir [SHORT](SHORT.md). |
| `features/` | `proposals` (le modèle propose des trades à prendre maintenant ; état gardé côté serveur : analyse en cours, dernier résultat, annulation), `learn` (progression du tutoriel). |
| `routes/` | Un *blueprint* Flask par domaine : `market`, `ai`, `backtest`, `exchanges`, `manual`, `learn`, `system`, `spa`. |
| `backtest.py` | Backtest d'une méthode sur l'historique Kraken. |

### Principes

- **Les six méthodes** (RSI, tendance, Bollinger, Donchian, MACD, momentum) sont enseignées par le tutoriel (`web/src/lib/learn/methods.ts`) et testables par le backtest
  (`market/strategies.py`) : si une règle change d'un côté, changer l'autre. Plus aucun bot ne les exécute.
- **Claude propose, le code dispose.** Que ce soit le Bot IA (`bots/ai/guards.py`) ou les propositions de trade (`features/proposals.py`),
  la sortie de Claude est nettoyée et bornée par le code ; le montant, les frais et le mode ne lui sont jamais confiés, et une proposition ne fait que pré-remplir le ticket.
- **Concurrence** : chaque bot a un thread et un verrou (`lock`) : un seul cycle / ordre / liquidation à la fois.
- **Persistance** : un JSON par bot (`config` + `state`), écrit de façon atomique. Paper et live partagent le fichier d'état d'un bot ; le
  changement de mode est refusé si le bot tourne ou si une position est ouverte.
- **Un stop ne s'éloigne jamais** : `guards.adjust` refuse qu'un modèle retire ou élargisse un stop loss ou un stop suiveur ; les refus sont écrits au journal. Gain/risque minimum (TP ÷ SL) vérifié à l'ouverture et à l'ajustement.
- **Appels aux modèles** : lus en flux ; un `Cancel` interrompt une analyse (propositions du Trading) en coupant la connexion, ce qui arrête aussi la génération d'Ollama.
- **Stops** : en paper, simulés par le programme. En live (Trading manuel et Bot IA), le stop loss est posé chez Kraken (`bots/live.py`) ; objectif et ordres limites restent surveillés localement.

### Fichiers de données (`data/`, ignoré par git)

`ai_config.json` / `ai_state.json` · `ai_backtests.json` · `ai_backtest_draft.json` (formulaire du backtest) · `manual_config.json` / `manual_state.json` · `learn_state.json` · `scenarios/` (bougies des marchés passés du backtest, un `.json.gz` par date de fin et par durée de bougie, rempli à la demande ou par `python -m server.backtest_ai.fetch`).

## Frontend — `web/src/`

React 19 + TypeScript + Vite. Un thème sombre (`styles/theme.css`) et des CSS modules pour les composants complexes. Largeur minimale
1300 px, aucun responsive, échelle globale 110 % (`--zoom` dans `theme.css`).

| Dossier | Contenu |
|---|---|
| `lib/` | Logique pure, sans React : `api` (fetch typé), `format`, `constants`, `scan`, `trade` (jauge « trade en cours »), `ticket` (aperçu d'un ordre), `activity`, `markers`, `tips`… |
| `lib/types/` | Types partagés avec l'API, par domaine (`market`, `ai`, `manual`, `activity`, `proposal`, `backtest`, `exchanges`). |
| `lib/learn/` | Tout le tutoriel : `methods`/`indicators` (signaux), `sim` (simulateur), `trials` (épreuves), `tunnel` (découpage en étapes), `coach`, `glossary`, `content/` (leçons par module). |
| `stores/` | État global (zustand) : `aiStore`, `manualStore`, `proposalStore`, `backtestStore`, `marketStore`, `learnStore`, `activityStore`, `uiStore` (notifications et confirmations) ; `runAction` factorise « appeler l'API, notifier le résultat, recharger ». |
| `hooks/` | `usePolling`, `useTradingSync`, `useReplaySession`, `useDismiss`, `useMaxRowsHeight`. |
| `components/` | `ui/` (Card, Field, NumberInput, StatusBadge, Tip…), `layout/` (barre latérale par sections, bloc d'indicateurs de page), `chart/`, `trade/` (carte « Trade en cours » commune), `market/` (tableau + graphique), `ai/`, `trading/` (ticket, propositions du modèle), `backtest/` (formulaire, onglets, résultats, courbe), `exchanges/`, `learn/`. |
| `pages/` | Une page par route : `TradingPage` (accueil, route `/`), `AutopilotPage` (`/autopilot`), `LearnPage`, `BacktestPage` (`/backtest`, section « Trading IA » du menu). |

### Conventions

- **Retours d'action** : jamais de `alert` ni `window.confirm`. Succès et échecs d'une action serveur s'affichent en **toast** (`toast.ok / error / info`, `ToastHost`, déjà géré par `runAction`) ; toute action sensible ou irréversible (ordre live, liquidation, reset, passage en live, effacement) demande une **confirmation** (`await confirmAction({ title, message, lines, danger })`, `ConfirmDialog`, focus sur « Annuler » si `danger`). Les messages de validation d'un formulaire restent en ligne.
- **Formulaires** : le brouillon vit dans le store et n'est rempli qu'une fois depuis la config enregistrée (le sondage ne l'écrase jamais) ;
  les propositions du modèle et le bouton « Acheter » du tableau Marché ne font que *pré-remplir* le ticket.
- **« Trade en cours »** : un composant unique (`components/trade/OpenTradeCard`) alimenté par un adaptateur par page
  (`aiTradeInput`, `manualTradeInput` dans `lib/trade.ts`).
- **Pas de calcul dans les composants** quand il peut être pur : on le met dans `lib/` (testable, réutilisable).
- Commentaires en français ; chaque fichier, composant ou fonction exportée porte un commentaire d'une ligne sur son rôle.

## Ajouter…

- **un réglage du trading manuel** : `DEFAULT_CONFIG` / `LIMITS` dans `server/bots/manual.py` → `web/src/lib/types/manual.ts` → `components/trading/ManualSettingsCard.tsx`.
- **un réglage du Bot IA** : `DEFAULT_CONFIG` / `LIMITS` dans `server/bots/ai/config.py` → `web/src/lib/types/ai.ts` et `lib/aiForm.ts` → `components/ai/AiSettingsCard.tsx` ; s'il doit aussi se régler dans le backtest : `OVERRIDES` (`backtest_ai/runner.py`) et `lib/backtest.ts`.
- **un champ aux propositions du modèle** : l'outil et `sanitize` dans `server/features/proposals.py` (le serveur borne tout) → `lib/types/proposal.ts` → `components/trading/Proposals.tsx`.
- **une méthode de trading** : `server/market/strategies.py` (signal + paramètres par défaut) et `backtest.py` (grille) ; pour le tutoriel : `lib/learn/methods.ts` et sa leçon dans `lib/learn/content/methods.ts`.
- **une page** : une route dans `web/src/App.tsx`, une entrée dans `components/layout/navigation.ts`, une page dans `pages/` ; côté Python, un blueprint dans `server/routes/`.
