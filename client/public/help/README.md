# Guide illustrations (isometric figures)

The nine SVGs are generated, not hand-drawn: edit `scripts/build-help-figures.mjs`
at the repo root and run

    node scripts/build-help-figures.mjs

Filenames are referenced by `HelpModal.jsx`, in guide order:

- `01-tracer.svg`   - relier des lettres voisines pour former un mot
- `02-valider.svg`  - bouton Valider, mot dans le dictionnaire
- `03-lettres.svg`  - la hauteur d'une tuile = la valeur de la lettre (E=1 ... X=10)
- `04-bonus.svg`    - cases DL/TL (jeton de lettre) et DW/TW (drapeau de mot)
- `05-longueur.svg` - escalier du bonus de longueur (+5, +10, +15, +20)
- `06-chrono.svg`   - chronometre de 2 minutes
- `07-modes.svg`    - les cinq modes de jeu et leur duree
- `08-indice.svg`   - l'ampoule revele un mot, pour 50 points
- `09-robots.svg`   - battre les 4 robots, le joueur sur la plus haute marche
- `10-robot-solveur.svg` - le robot repasse sa solution tuile par tuile (traceur à portique)
- `11-dictionnaire.svg`  - le dictionnaire est un meuble à tiroirs, une lettre ouvre le tiroir suivant

The numbers drawn come from the game rules in `server/src/score.js` (letter values,
length bonus) and `worker/src/game-room.js` (hint cost): change them together.

Format: 16:9 (800x450), dark card in the site palette, CSS animations disabled under
`prefers-reduced-motion`. The old hand-drawn `*.png` are no longer referenced.
