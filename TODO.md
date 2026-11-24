# TODO

## Qualité

- [x] Vitest + Prettier + ESLint + Playwright et script `check` (2026-11-25).
- [x] Tester la logique pure : format, échelles, pondération A, bruits, niveau dB(A), règle des 3 dB, activités (2026-11-25).
- [x] Découper `index.html` en sources avec build en fichier unique (Vite + vite-plugin-singlefile) (2026-11-25).
- [ ] Continuer à sortir la logique de `src/main.js` (≈ 1 100 lignes, toujours un bloc de fermeture) : oscilloscope (`draw`), audio (`start`/`stop`), activités (Son ou bruit ?, Âge de l'oreille), menus déroulants.
- [ ] Ajouter des tests e2e : Âge de l'oreille, Son ou bruit ?, Audiogramme, points de mesure, calibration.

## Mise en ligne

- [ ] Workflow GitHub Pages qui publie `dist/` (le fichier unique construit).
- [ ] Polices Google (Barlow) chargées depuis le réseau : le README annonce « aucune donnée envoyée » et un usage hors ligne. Les embarquer dans le build (ou retirer la mention).
- [ ] Numéro de version : 1.x alors que la mise en ligne n'est peut-être pas faite (0.x avant mise en ligne). À confirmer.

## Fait

- [x] Dépôt git initialisé (2026-11-25).
- [x] Changelog 1.2.0 regroupé par rubrique (2026-11-25).
