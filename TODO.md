# TODO

## Qualité

- [x] Vitest + Prettier + ESLint + Playwright et script `check` (2026-11-25).
- [x] Tester la logique pure : format, échelles, pondération A, bruits, niveau dB(A), règle des 3 dB, activités (2026-11-25).
- [x] Découper `index.html` en sources avec build en fichier unique (Vite + vite-plugin-singlefile) (2026-11-25).
- [x] Modules état, stockage et audio extraits de `src/main.js` (2026-11-25).
- [ ] Continuer la modularisation de `src/main.js` (≈ 1 800 lignes, toujours un bloc de fermeture) : oscilloscope (`draw`, points de mesure), frises, une activité par fichier (dont le balayage de l'âge, encore dans `main.js`), interface (onglets, thème, menus déroulants), CSS en plusieurs fichiers.
- [ ] Ajouter des tests e2e : Son ou bruit ?, Audiogramme, points de mesure, calibration.

## Mise en ligne

- [ ] Workflow GitHub Pages qui publie `dist/` (le fichier unique construit).
- [ ] Polices Google (Barlow) chargées depuis le réseau : le README annonce « aucune donnée envoyée » et un usage hors ligne. Les embarquer dans le build (ou retirer la mention).
- [ ] Numéro de version : 1.x alors que la mise en ligne n'est peut-être pas faite (0.x avant mise en ligne). À confirmer.

## Fait

- [x] Dépôt git initialisé (2026-11-25).
- [x] Changelog 1.2.0 regroupé par rubrique (2026-11-25).
