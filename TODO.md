# TODO

## Qualité

- [x] Vitest + Prettier + ESLint + Playwright et script `check` (2026-11-25).
- [x] Tester la logique pure : format, échelles, pondération A, bruits, niveau dB(A), règle des 3 dB, activités (2026-11-25).
- [x] Découper `index.html` en sources avec build en fichier unique (Vite + vite-plugin-singlefile) (2026-11-25).
- [x] Modules état, stockage et audio extraits de `src/main.js` (2026-11-25).
- [x] Oscilloscope (`scope.js`) et points de mesure (`points-ui.js`, `lib/points.js`) extraits de `src/main.js` (2026-11-25).
- [x] Frises et activités (un module par activité) extraites de `src/main.js`, réduit à 616 lignes (2026-11-25).
- [x] Générateur, lectures, interface (`src/ui/`) et CSS en 9 fichiers extraits ; `src/main.js` réduit à 87 lignes (2026-11-25).
- [x] CSS regroupé par thème, redéfinitions fusionnées, sélecteurs morts supprimés ; vérifié par comparaison du style calculé (2026-11-25).
- [x] Tests e2e : activités, calibration, frises, vérification de réponse (2026-11-25).
- [x] Tests e2e : menus déroulants au clavier, aide, raccourcis clavier, mode projection (2026-11-25).

## Interface

- [x] Activités en accordéon, tag MSP, tag et score dans le volet (2026-11-25).
- [x] Tags de matière dans l'en-tête ; le volet ouvert masque les autres, croix pour le refermer sans réinitialiser (2026-11-25).
- [x] Spot animé avec vitesse de balayage Auto, delta time (2026-11-25). Retour possible : « vitesse verticale » interprétée comme la sensibilité existante.
- [x] Activité « Limites du matériel » (balayage, deux clics, résultat à la place de l'écran) (2026-11-25).
- [x] Bouton ⬇ de téléchargement du fichier autonome, refus explicite en version de développement (2026-11-25).
- [x] Sources et animaux intégrés au bandeau du spectre ; mode de niveau CAP / Bac Pro supprimé (2026-11-25).
- [ ] Améliorer « Limites du matériel » (volume, référence indépendante, temps de réaction, seuils) : voir `docs/ideas/limits-activity-improvements.md`.
- [ ] **Bug (déjà présent dans la version d'origine)** : entre 600 et 860 px de large (tablette en portrait), la colonne de l'oscilloscope s'écrase à environ 66 px, car la règle `.bench.dbt` (bandeau du haut) l'emporte sur le repli en une colonne. À corriger dans `src/styles/overrides.css`.
- [ ] Idée (rendu du spot plus réaliste) : décroissance exponentielle de la rémanence, léger halo / flou du fond de l'écran, intensité du spot qui pâlit quand le balayage est rapide. Non prioritaire : le rendu actuel suffit pour l'usage pédagogique.
- [ ] Nouvelles activités à ajouter (liste à définir avec Vivien) ; l'accordéon tient jusqu'à environ 10 volets, au-delà prévoir des cartes filtrables (voir la maquette).

## Avant la mise en ligne (projet pas encore publié ; version 1.0.0 à la mise en ligne)

- [ ] Workflow GitHub Pages qui publie `dist/` (le fichier unique construit).
- [ ] Polices Google (Barlow) chargées depuis le réseau : le README annonce « aucune donnée envoyée » et un usage hors ligne. Les embarquer dans le build (ou retirer la mention).

## Fait

- [x] Dépôt git initialisé (2026-11-25).
- [x] Changelog 0.12.0 regroupé par rubrique (2026-11-25).
- [x] Versions renumérotées en 0.x : projet pas encore en ligne (2026-11-25).
