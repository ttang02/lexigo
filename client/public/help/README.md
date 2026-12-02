# Guide illustrations (isometric figures)

The five SVGs are generated, not hand-drawn: edit `scripts/build-help-figures.mjs`
at the repo root and run

    node scripts/build-help-figures.mjs

Filenames are referenced by `HelpModal.jsx`:

- `01-tracer.svg`  - relier des lettres voisines pour former un mot
- `02-valider.svg` - bouton Valider, mot dans le dictionnaire
- `03-bonus.svg`   - cases DL/TL (jeton de lettre) et DW/TW (drapeau de mot)
- `04-chrono.svg`  - chronometre de 2 minutes
- `05-robots.svg`  - battre les 4 robots, le joueur sur la plus haute marche

Format: 16:9 (800x450), fond sombre aux couleurs du site, animations CSS
desactivees sous `prefers-reduced-motion`. Les anciens `*.png` (style dessine a
la main) ne sont plus references.
