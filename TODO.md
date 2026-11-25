# TODO

## Qualité

- [x] Vitest + Prettier + ESLint + Playwright et script `check` (2026-11-25).
- [x] Tester la logique pure : format, échelles, pondération A, bruits, niveau dB(A), règle des 3 dB, activités (2026-11-25).
- [x] Découper `index.html` en sources avec build en fichier unique (Vite + vite-plugin-singlefile) (2026-11-25).
- [x] Modules état, stockage et audio extraits de `src/main.js` (2026-11-25).
- [x] Oscilloscope (`scope.js`) et points de mesure (`points-ui.js`, `lib/points.js`) extraits de `src/main.js` (2026-11-25).
- [x] Frises et activités (un module par activité) extraites de `src/main.js`, réduit à 616 lignes (2026-11-25).
- [ ] Modularisation restante : interface de `src/main.js` (thème, menus déroulants, aide, onglets, projection, raccourcis, niveau CAP), générateur (fréquence, forme d'onde), et CSS en plusieurs fichiers.
- [x] Tests e2e : activités, calibration, frises, vérification de réponse (2026-11-25).
- [ ] Tests e2e : menus déroulants au clavier, aide, raccourcis clavier, mode projection.

## Mise en ligne

- [ ] Workflow GitHub Pages qui publie `dist/` (le fichier unique construit).
- [ ] Polices Google (Barlow) chargées depuis le réseau : le README annonce « aucune donnée envoyée » et un usage hors ligne. Les embarquer dans le build (ou retirer la mention).
- [ ] Numéro de version : 1.x alors que la mise en ligne n'est peut-être pas faite (0.x avant mise en ligne). À confirmer.

## Fait

- [x] Dépôt git initialisé (2026-11-25).
- [x] Changelog 1.2.0 regroupé par rubrique (2026-11-25).
