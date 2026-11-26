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
- [x] Deux onglets (Instrument, Activités), réglages de l'oscilloscope sous l'écran en curseurs à crans, calibration repliée (2026-11-26).
- [x] 2 tracés mémorisés (couleurs Okabe-Ito au hasard, tirets / points) avec légende, un seul bouton ; calibration en fenêtre ; Auto désactivé par défaut (2026-11-26).
- [x] Type de signal en liste déroulante groupée, affichage Tracé / Spot / Les deux en boutons radio, ralenti supprimé, valeur de calibration hors du bouton avec croix, Auto resynchronisé (2026-11-26).
- [x] Fréquence et niveau modifiables au clic sur leur valeur, crayon ✎, champ Hz supprimé ; famille visible dans la liste du signal (2026-11-26).
- [x] Tous les curseurs pleine largeur, calibre sur la ligne du libellé ; hauteur du panneau fixe pour tous les signaux (2026-11-26).
- [ ] Page sans défilement : impossible sur 840 px de haut (il faudrait gagner ≈ 220 px). Visée réaliste, la 1080p (zone visible ≈ 950 px) : en-tête sur une ligne (≈ 50 px), bandeau du spectre resserré (≈ 40 px), espacements du panneau (≈ 60 px). Le panneau seul n'y suffit pas (l'écran suit sa hauteur).

### Réserves du comparatif ancienne / nouvelle interface (2026-11-26)

Par ordre de priorité ; les deux premières sont de petites retouches sans risque pour la mise en page. Auto décoché par défaut n'est pas une réserve : c'est voulu (voir les décisions du CHANGELOG).

- [ ] **Mémoriser au-dessus de la calibration** : actions fréquentes en haut, calibration (rare, enseignant) tout en bas ; la place réservée en mode bruit passe alors sous la calibration.
- [ ] **Rendre visible le but de Mémoriser** (comparer deux sons) : l'ancienne interface avait le titre « Comparer deux sons » et une ligne d'explication ; aujourd'hui l'infobulle seule, absente sur TBI. Sous-titre « Comparer » ou libellé « Mémoriser pour comparer ».
- [ ] Description du bruit en 12 px (réduite pour la hauteur fixe) : vérifier sa lisibilité en projection, au fond de la classe.
- [ ] Vide de 12 px sous le curseur de fréquence pour un son (prix de la hauteur fixe) : discret, à surveiller.
- [ ] Curseur de vitesse visible et grisé en mode Tracé : gardé pour que l'écran ne saute pas, mais il encombre.
- [ ] Cibles tactiles : boutons radio et cases de 22 px, justes au doigt sur TBI ; viser 28 px.
- [ ] Fréquences de référence : classement infrasons / audibles / ultrasons perdu (le bandeau du spectre compense en partie).
- [ ] À décider : étendre la saisie directe à la base de temps, la sensibilité et la vitesse (calibre le plus proche) ?
- [x] Bug : sons superposés dans les activités (démarrages concurrents) (2026-11-26).
- [ ] Améliorer « Limites du matériel » (volume, référence indépendante, temps de réaction, seuils) : voir `docs/ideas/limits-activity-improvements.md`.
- [ ] **Bug (déjà présent dans la version d'origine)** : entre 600 et 860 px de large (tablette en portrait), la colonne de l'oscilloscope s'écrase à environ 66 px, car la règle `.bench.dbt` (bandeau du haut) l'emporte sur le repli en une colonne. À corriger dans `src/styles/overrides.css`.
- [ ] Idée (rendu du spot plus réaliste) : décroissance exponentielle de la rémanence, léger halo / flou du fond de l'écran, intensité du spot qui pâlit quand le balayage est rapide. Non prioritaire : le rendu actuel suffit pour l'usage pédagogique.
- [ ] Nouvelles activités à ajouter (liste à définir avec Vivien) ; l'accordéon tient jusqu'à environ 10 volets, au-delà prévoir des cartes filtrables (voir la maquette).

## Plus tard : oscilloscope réaliste (voir `docs/ideas/realistic-oscilloscope.md`)

- [ ] Entrée micro : afficher le son réellement capté.
- [ ] Déclenchement (trigger) : niveau et front, pour stabiliser un signal réel.
- [ ] Deux voies (émis / capté) : retard de propagation, atténuation.
- [ ] Sonomètre intégré au micro, après calibration.
- [ ] Boutons de position verticale et horizontale ; léger bruit de fond sur la trace.
- [ ] Spectre (FFT) du son capté.

## Avant la mise en ligne (projet pas encore publié ; version 1.0.0 à la mise en ligne)

- [ ] Workflow GitHub Pages qui publie `dist/` (le fichier unique construit).
- [ ] Polices Google (Barlow) chargées depuis le réseau : le README annonce « aucune donnée envoyée » et un usage hors ligne. Les embarquer dans le build (ou retirer la mention).

## Refactoring (audit du code, 2026-11-25)

- [x] Balayage commun (`sweep.js`), `$` unique strict (`dom.js`), constantes d'audition (`hearing.js`) (2026-11-25).
- [x] Helpers `renderList` / `setChecked` / `setDirection` ; échappement des noms de points (2026-11-25).
- [ ] Mesurer la couverture de tests (`@vitest/coverage-v8`, à valider : nouvelle dépendance).
- [ ] Remplacer l'objet `env` fourre-tout par des dépendances explicites ; supprimer l'ordre d'initialisation fragile dans `main.js`.
- [ ] Traiter les 18 `!important` de `activities.css` et réduire `overrides.css`.
- [ ] Gestionnaire commun des `setTimeout` / `requestAnimationFrame` (annulation en changeant d'activité).
- [ ] État `st` : un point d'entrée unique par champ partagé (`st.pending` modifié à 9 endroits, `st.sweep` par plusieurs modules).
- [ ] Squelette commun `age.js` / `limits.js` (fin de balayage, bouton de clic, résumé) à factoriser avant une troisième activité de balayage.
- [ ] Graduations du spectre (`friezes.js`) et plages ultrason des sources (`lib/friezes.js`) à relier aux constantes `HEARING_*`.
- [ ] Typage : JSDoc vérifié (`// @ts-check`) ou TypeScript, au moins pour les signatures `env`.
- [ ] Séparer les textes pédagogiques du code (fichier de données), pour la relecture par un collègue enseignant.

## Audit pertinence (2026-11-25)

Priorités issues de l'analyse accessibilité / sécurité / exactitude / ergonomie.

### Priorité haute

- [ ] Embarquer les polices Barlow dans le build (sécurité, RGPD, hors ligne réel) : voir aussi « Avant la mise en ligne ».
- [ ] Avertissement de volume au premier lancement (balayage, bruits, casque).
- [ ] Libellés texte sur les zones 80–85 et 85–87 de l'échelle des niveaux (aujourd'hui couleur seule).
- [ ] Audit axe-core avec Playwright, ajouté au `check`.
- [ ] Nuancer « Dangereux » à 87 dB(A) (valeur limite en tenant compte des protections) ; préciser que « Âge de l'oreille » et l'audiogramme sont des simulations, pas un test d'audition.

### Accessibilité

- [ ] Description textuelle (forme d'onde, frises, audiogramme, résultat « Limites ») à la place du simple `aria-label` générique.
- [ ] Alternative visuelle à l'écoute pour élèves sourds ou malentendants ; pistes pour élèves malvoyants.
- [ ] `prefers-reduced-motion` aussi pour le spot animé et le balayage.
- [ ] Vérifier contrastes, taille des cibles tactiles, ordre de tabulation de l'accordéon.

### Sécurité

- [ ] Content-Security-Policy ; relire les 19 usages de `innerHTML` (contenus internes uniquement).

### Exactitude disciplinaire

- [ ] Mentionner le niveau de crête (135 dB(C)) en plus de la dose moyenne.
- [ ] « Limites du matériel » : seuils et conclusion moins affirmés (voir `docs/ideas/limits-activity-improvements.md`).

### Ergonomie

- [ ] Garde-fou CAP pour l'Audiogramme (dépasse les attendus du CAP) maintenant que le mode de niveau est supprimé.
- [ ] « Limites du matériel » : mode où le professeur clique pour la classe.

## Fait

- [x] Dépôt git initialisé (2026-11-25).
- [x] Changelog 0.12.0 regroupé par rubrique (2026-11-25).
- [x] Versions renumérotées en 0.x : projet pas encore en ligne (2026-11-25).
