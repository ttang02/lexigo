# Lexigo

Implémentation web du jeu de mots **Lexigo** en français. Trouve un maximum de mots dans une grille 4×4 en glissant d'une lettre à l'autre avant la fin du timer, marque des points selon la longueur des mots et les bonus de cases, puis compare ton score sur un leaderboard partagé. Un mode **Replay du robot** rejoue ensuite la solution optimale calculée côté serveur, tuile par tuile.

## Fonctionnalités

- **Grille 4×4** avec lettres pondérées (fréquences du français), bonus de lettre (DL/TL) et de mot (DW/TW)
- **Sélection au glissé** (souris / tactile) avec tracé SVG reliant les tuiles, flash de validation et score flottant
- **Validation serveur** : dictionnaire français chargé en Trie en mémoire, vérification du chemin (adjacence, pas de réutilisation)
- **Timer 2 min**, score en direct, légende des bonus repliable
- **Modes de jeu** : Normal (2 min), **Bombe** (60 s), **Défi du jour** (même grille pour tous), **1v1** entre amis, **Entraînement** et **Mot le plus long**
- **Mode Entraînement** : 5 minutes, score jamais envoyé au classement ; l'écran de fin révèle les 12 mots les plus rentables que tu as manqués (côté client uniquement)
- **Mode Mot le plus long** : 2 minutes, sans classement ; l'écran de fin compare ton plus long mot au plus long possible sur la grille
- **Écran de fin animé** : score révélé, rang parmi les joueurs, ghost buttons de navigation
- **Robot replay** : solution optimale rejouée en surbrillance progressive, mot par mot
- **Leaderboard persistant** (SQLite, upsert par pseudo) avec podium du top 3
- **PWA** : icônes (any + maskable), apple-touch-icon et image de partage Open Graph
- **Guide « Comment jouer »** illustré par 11 figures isométriques SVG
- **Accessibilité** : focus visible, respect de `prefers-reduced-motion`, ARIA sur la grille
- **Gestion d'erreur réseau** : reconnexion / retry sur les appels API

## Stack technique

| Côté | Techno |
|---|---|
| Client | React 18, Vite 5, Tailwind CSS 3, Framer Motion 11 |
| Serveur | Node 20, Express 5, `node:sqlite` (built-in), Trie en mémoire |
| Tests | Vitest 2, React Testing Library, Supertest |
| Lint | ESLint 9 (flat config) |
| Monorepo | pnpm workspaces |

## Arborescence

```
ruzzle/
├── client/                  # Front React + Vite
│   ├── src/
│   │   ├── components/      # Tile, Grid, Timer, BonusLegend, FloatingScore, Leaderboard…
│   │   ├── screens/         # Menu, Game, End, RobotReplay, LeaderboardScreen
│   │   ├── hooks/           # useDrag, useTimer, useGameState…
│   │   ├── styles/          # Tailwind config, globals
│   │   ├── api.js           # client HTTP (/api/grid, /validate, /scores)
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/                  # API Express
│   ├── src/
│   │   ├── index.js         # bootstrap
│   │   ├── app.js           # routes /api/*
│   │   ├── grid.js          # génération de grille pondérée
│   │   ├── gridCache.js     # cache TTL des grilles servies
│   │   ├── dict.js          # chargement + Trie du dictionnaire FR
│   │   ├── solver.js        # DFS solution optimale (pour le replay)
│   │   ├── validate.js      # validation chemin + score
│   │   ├── score.js         # règles de scoring (longueur + bonus)
│   │   └── db.js            # SQLite leaderboard
│   ├── data/
│   │   ├── dict.txt         # dictionnaire FR (à fournir, voir Setup)
│   │   └── scores.sqlite    # créé au runtime
│   ├── tests/
│   └── package.json
├── docs/superpowers/        # specs & plans
├── package.json             # workspace root
├── pnpm-workspace.yaml
└── .env.example
```

## Prérequis

- **Node.js ≥ 20** (le serveur utilise le module built-in `node:sqlite`)
- **pnpm ≥ 9** (`npm install -g pnpm`)
- Un fichier dictionnaire français (un mot par ligne, UTF-8) — non distribué dans le repo

## Installation

```bash
# 1. Cloner le dépôt
git clone <url-du-repo> ruzzle
cd ruzzle

# 2. Installer les dépendances des deux workspaces
pnpm install

# 3. Configurer l'environnement
cp .env.example .env
# (ajuste DICT_PATH / PORT / GRID_TTL_MS si besoin)

# 4. Fournir un dictionnaire FR
#    Place un fichier texte (un mot par ligne, UTF-8) dans :
#    server/data/dict.txt
#    Les mots sont normalisés au chargement (uppercase, accents retirés),
#    longueur min : 2.

# 5. Démarrer en développement
pnpm dev
```

Une fois lancé :

- Client : <http://localhost:5173>
- Serveur API : <http://localhost:3001>

## Variables d'environnement (`.env`)

| Variable | Défaut | Description |
|---|---|---|
| `DICT_PATH` | `server/data/dict.txt` | Chemin vers le dictionnaire FR |
| `PORT` | `3001` | Port d'écoute du serveur Express |
| `NODE_ENV` | `development` | Mode Node |
| `GRID_TTL_MS` | `600000` | Durée de vie d'une grille en cache serveur (10 min) |

## Scripts

À la racine (monorepo pnpm) :

| Commande | Description |
|---|---|
| `pnpm dev` | Lance client + serveur en parallèle (concurrently) |
| `pnpm build` | Build de production du client (`client/dist`) |
| `pnpm test` | Lance les suites Vitest des deux workspaces |
| `pnpm lint` | Lint ESLint sur client + serveur |

Scripts ciblés :

```bash
pnpm --filter client dev        # client seul (Vite)
pnpm --filter client test       # tests front
pnpm --filter server dev        # serveur seul (nodemon)
pnpm --filter server test       # tests back (Vitest + Supertest)
pnpm --filter server start      # serveur en production
```

## Assets générés

Les icônes et les figures d'aide sont produites par des scripts, pas dessinées à la main : ne modifie
pas les fichiers de sortie directement, relance le script.

| Commande | Sortie |
|---|---|
| `node scripts/generate-icons.mjs` | `client/public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`, `og-image.png` (à partir de `icon.svg`, `icon-maskable.svg`, `og-image.svg`) |
| `node scripts/build-help-figures.mjs` | `client/public/help/01-tracer.svg` … `09-robots.svg` (guide « Comment jouer », voir `client/public/help/README.md`) |

`generate-icons.mjs` a besoin de [`sharp`](https://sharp.pixelplumbing.com/) : il le cherche d'abord
dans les dépendances, puis dans le store pnpm. Si besoin, `pnpm add -wD sharp`.

## Mise en production

```bash
pnpm build                            # build du client
NODE_ENV=production pnpm --filter server start
```

Le client buildé (`client/dist`) peut être servi par n'importe quel host statique (Nginx, Caddy, Vercel, Netlify…) en pointant `/api/*` vers le serveur Node.

## Déploiement sur Cloudflare Workers

Lexigo tourne aussi entièrement sur Cloudflare : un Worker sert le client (`client/dist`)
et l'API `/api/*`. Les scores persistent dans **D1**, le dictionnaire privé vit dans **R2**,
et l'état éphémère des parties / rooms 1v1 / leaderboard live est porté par des
**Durable Objects** (WebSockets). La configuration est dans `wrangler.jsonc` (aucun
identifiant de compte ni secret n'y est committé).

```bash
# 1. Dépendances
pnpm install

# 2. Connexion à Cloudflare (ouvre le navigateur)
pnpm run cf:login

# 3. Créer ou retrouver la base D1 et son database_id.
#    Ne committe PAS ton vrai database_id.
#    Configure ensuite CLOUDFLARE_D1_DATABASE_ID, pas wrangler.jsonc.
pnpm run cf:d1:create
pnpm run cf:d1:list

# 4. Créer le bucket R2 du dictionnaire
pnpm run cf:r2:create

# 5. Téléverser le dictionnaire dans R2 (sous la clé dict.txt)
pnpm run cf:dictionary:upload

# 6. Appliquer les migrations D1 sur la base distante (crée la table scores)
pnpm run cf:db:migrate:remote

# 7. Build du client + déploiement du Worker
pnpm run deploy
```

`wrangler.jsonc` garde volontairement le placeholder
`REPLACE_WITH_YOUR_D1_DATABASE_ID`. `pnpm run cf:prepare` genere
`wrangler.deploy.jsonc` avec `CLOUDFLARE_D1_DATABASE_ID`; si la
variable manque, le deploy s'arrete avant l'appel API Cloudflare avec un message
clair au lieu de l'erreur `binding DB of type d1 must have a valid database_id`.

> Les bindings (`ASSETS`, `DB`, `DICTIONARY`, `GAME`, `ROOM`, `LEADERBOARD`) sont
> déclarés dans `wrangler.jsonc`. `pnpm --filter worker build` lance un
> `wrangler deploy --dry-run` pour valider la config sans déployer.

## API

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/api/grid` | Génère une nouvelle grille et la met en cache (TTL configurable). |
| `POST` | `/api/validate` | Valide un chemin + mot contre une grille en cache ; renvoie le score. |
| `POST` | `/api/scores` | Upsert d'un score par pseudo (uniquement si supérieur à l'existant). |
| `GET` | `/api/scores?limit=N` | Top N des scores (décroissant) + total de joueurs. |
| `GET` | `/api/solve?gridId=…` | Solution optimale d'une grille en cache (utilisé par le replay robot). |

## Tests

```bash
pnpm test                                    # tout
pnpm --filter client test                    # front uniquement
pnpm --filter server test                    # back uniquement
pnpm --filter client exec vitest --coverage  # couverture
```

## Documentation interne

Specs détaillées et plans d'implémentation : `docs/superpowers/specs/`
(notamment `2026-05-15-ruzzle-game-design.md` pour le design complet).
