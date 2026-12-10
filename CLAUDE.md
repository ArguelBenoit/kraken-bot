# Kraken Bot — contexte du projet

Plateforme de trading sur **Kraken** (spot, paire contre stablecoin USDC/USDT ; long, et short en marge dans le Trading manuel) avec interface web locale : trading manuel (accueil) assisté par Claude, Bot IA, tutoriel.
Projet perso de l'utilisateur (francophone) : réponds en français, reste concis, et valide avant toute action touchant à de l'argent réel.
Présentation : `README.md`. Détails : `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/STRATEGIES.md`, `docs/TUTORIEL.md`.

## Lancer

    ./run.sh          # dev : API Flask + UI Vite (rechargement à chaud) -> http://127.0.0.1:5173
    ./run.sh prod     # build de l'UI puis un seul serveur -> http://127.0.0.1:5000
    python -m server  # API seule ; python -m server.backtest ETHUSDC rsi

Mode **paper** par défaut (vrais prix, ordres simulés, aucune clé). Le **live** exige `.env` (`KRAKEN_API_KEY`, `KRAKEN_API_SECRET`, droits Query Funds + Create Orders, jamais de retrait).
Après une modif **Python** : relancer le serveur. Les modifs de `web/src` se rechargent seules en dev ; en prod, refaire `./run.sh prod`.

## Structure (résumé — voir docs/ARCHITECTURE.md)

- `server/` : `settings`, `app`, `services` (singletons Bot IA + trader manuel), `core/` (storage, journal, cache, llm, transport, exchanges (échanges du Bot IA), providers, limits), `market/` (kraken, indicators, strategies [backtest], pairs, prices, scan, chart, snapshot),
  `bots/ai/` (config, presets [3 préréglages de formulaire : hausse, baisse, sans tendance], prompt, guards, account, bot), `backtest_ai/` (backtest du Bot IA : data, engine, stats, runner), `bots/manual.py` (+ `manual_config.py`), `bots/positions.py` (calculs long/short), `bots/live.py` (ordres et stops Kraken), `features/` (proposals, learn), `routes/` (un blueprint par domaine), `backtest.py`.
- `web/src/` : `lib/` (logique pure, `types/`, `learn/`), `stores/` (zustand), `hooks/`, `components/` (ui, layout, chart, trade, bot, ai, trading, backtest, learn), `pages/`, `theme/` (système Chakra).
- Données dans `data/` (créé au besoin, ignoré par git ; `settings.data_file(nom)`) : `ai_*.json`, `manual_*.json`, `learn_state.json`, `scenarios/` (marchés passés du backtest).

## Règles de conception

- **Modèles** : `core/llm.py` (`call_tool(provider, model, …)`) gère trois formats : Anthropic, compatible OpenAI (OpenAI, Gemini, Mistral, Groq, DeepSeek, xAI, OpenRouter) et Ollama ; `core/providers.py` liste les fournisseurs (clé `.env`, URL, modèles d'exemple). Le Bot IA (`ai_config.json`) et les propositions du Trading (`manual_config.json`) ont chacun `provider` + `model`, mémorisés côté serveur. Liste des modèles demandée à l'API du fournisseur (`GET /api/models/<fournisseur>`, select dans `ModelPicker`). Les appels sont lus en flux (`core/transport.py`, `http.client`) : un `Cancel` coupe la connexion depuis un autre thread (arrête la génération d'Ollama ; annulation des propositions du Trading). Pas de suivi de prix : compteur d'appels/tokens seulement, Exposition max, perte jour max, appels max, gain/risque min (TP ÷ SL, 1,5 par défaut) : champ vide = aucune restriction (`None`) ; frais vide = 0. Ollama (local, sans clé, `OLLAMA_URL`) : API native `/api/chat` pour fixer `num_ctx` (défaut Ollama trop petit) ; outil d'abord, sinon sortie JSON contrainte par le schéma (modèles sans outils). Autres serveurs locaux (LM Studio, vLLM) : pas encore.
- **Le modèle propose, le code dispose** : Bot IA et propositions de trade (`features/proposals.py`, qui ne font que pré-remplir le ticket) passent par des garde-fous codés ; Le modèle ne règle jamais montant, frais, mode, et ne peut jamais éloigner ni retirer un stop (`guards.adjust` : stop loss et suiveur ne font que se resserrer).
- **Backtest du Bot IA** (`/backtest`, page annexe : lien dans la section « Trading IA » du menu) : rejoue le vrai prompt et les vrais garde-fous sur les bougies passées (720 max ; dernières bougies Kraken, ou l'un des 15 marchés passés de `backtest_ai/scenarios.py` — hausse, baisse, sans tendance —, bougies Binance gardées dans `data/scenarios/` pour un rejeu identique ; `end` côté API), jamais d'ordre ni d'écriture de l'état du bot ; stop avant objectif dans une même bougie, exécution à l'ouverture.
- **Échanges avec le modèle** : un clic sur une décision (Bot IA ou backtest) ouvre `ExchangeDialog` (demande + réponse). `core/exchanges.py` garde les 60 derniers du Bot IA dans `data/ai_exchanges.json` (`call_tool(..., trace={})` y range l'identifiant, lié à la décision) ; le backtest garde les siens dans l'essai (`exchanges`, lus par `GET /api/backtest/<id>/exchange/<n>`).
- Les six méthodes ne sont plus exécutées par un bot : tutoriel (`lib/learn/methods.ts`) et backtest (`market/strategies.py`) en ont chacun une copie, à modifier ensemble.
- **Short** : Trading manuel (paper simulé, live désactivé par défaut : `allow_live_short`) et Bot IA (case « Autoriser les shorts » `allow_short`, désactivée par défaut, vaut pour paper ET live ; levier max `max_leverage`, confiance +0,1 par rapport à un achat, mêmes calculs `bots/positions.py`). Marge Kraken jamais validée ; stop loss obligatoire. Détails : `docs/SHORT.md`.
- **Stops** : en paper tout est simulé localement. En live (Trading manuel et Bot IA), `bots/live.py` pose le stop loss (sinon le stop suiveur) chez Kraken (`stop-loss` / `trailing-stop`, `reduce_only` en marge), le suit et le repose s'il disparaît ; objectif et ordres limites restent locaux. **Jamais exécuté sur un compte réel** : vérifier avec `python -m server.check_kraken` (`validate=true`). Live : `confirm:true` exigé côté serveur pour les ordres manuels.
- `/api/connections` n'expose jamais les valeurs des variables d'environnement.
- Le « Bot IA » (code, docs) s’appelle **Autopilot** dans l’interface.
- Le Trading est la page d'accueil (`/`) ; le bot simple a été supprimé (voir l'historique git si besoin).
- Interface : pas de `alert` / `window.confirm`. Retours d'action en toast (`stores/uiStore.ts` : `toast.ok/error/info`, via `runAction`) ; actions sensibles derrière `await confirmAction({...})` (`danger: true` pour le live / irréversible).
- Ne jamais renvoyer le résultat de `window.scrollTo(...)` depuis un `useEffect` (écran noir).
- Interface : **Chakra UI v3** (pas de fichier CSS ni de `className`), thème sombre forcé (`<html class="dark">`) monospace « nébuleuse » (fond en dégradés, blocs en verre dépoli). Couleurs (`primary` indigo, `secondary` cyan, `ok`, `ko`, `warn`), rayons et fonds dans `theme/system.ts` ; styles partagés (dégradé de texte, bordure dégradée, verre) dans `theme/styles.ts` ; graphiques canvas : `themeColor()` (`lib/theme.ts`). Composants de base dans `components/ui/` : les réutiliser. Un `<button>` écrit à la main prend `type="button"` (sinon il envoie le formulaire). Largeur minimale 1300 px, aucun responsive. Icônes `lucide-react`.
- Code propre : pas de code mort, pas de gros fichiers (découper par fonction), un commentaire sur chaque symbole exporté, **pas de tests** (retirés volontairement, voir commit `888267d`).

## Conventions de travail avec l'utilisateur

- Il demande des ajustements d'interface un par un et vérifie à l'œil : tester le rendu réel sur une **copie isolée** du projet (autre `PORT`, autre dossier),
  **jamais** en écrivant dans le vrai `state.json` / `config.json` (son serveur tourne en parallèle).
- **Ne jamais `pkill -f server`/`app.py`** : arrêter ses propres serveurs de test par PID (port + cwd). Chromium (snap) n'écrit ses captures que sous `~/snap/chromium/common/`.
- Test navigateur : Chromium headless + DevTools (`--remote-debugging-port`) piloté par un script node jetable avec `ws` installé hors du projet ; boutons cliqués par texte exact, apostrophes `’`.
- Commandes web (dans `web/`) : `npm run dev`, `npm run build` (typecheck + build), `npm run typecheck`.
- Ne jamais committer `.env`. Ne pas lancer d'ordres live ni faire de commit/push sans demande explicite.

## Limites connues

Live jamais testé en réel ; Bot IA : ordres refusés sous `ordermin` (le client Kraken arrondit les volumes) ; bots non redémarrés automatiquement et non coordonnés entre eux ;
720 bougies max par durée (backtests courts, biais de sélection). Idées : service systemd, état paper/live séparé.
