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
- [x] Sécurité : parseurs stricts du stockage, CSP, règle ESLint contre l'injection de HTML (2026-11-27).
- [ ] Sécurité : `npm audit` avant chaque mise en ligne ; héberger Barlow en local pour retirer Google Fonts de la CSP (et rendre le fichier téléchargé vraiment hors ligne).
- [x] e2e en échec dans le travail en cours (repassent le 2026-11-28) : `screen-size.spec.js` « ⚙ Réglages » (bouton attendu désactivé). Le test « 1024×768 » repasse depuis le déplacement du bouton œil (2026-11-27).
- [ ] Réglettes des boutons de référence sous 1181 px (rangées sous l'écran) : à décider après validation de l'aperçu `docs/previews/computer/instrument-casing.html`.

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
- [x] Écran au format 10 × 8 à carreaux carrés dans une façade, en mode normal et en projection (2026-11-27).
- [ ] Projection sur petits écrans : l'écran 10:8 est limité par la hauteur (333×267 sur 1366×768, 225×180 sur 1024×768). Piste : mesures (période, fréquence…) en colonne à côté de l'écran quand la place en largeur est libre, en-tête de projection sur une ligne.
- [x] Menu ☰ / Échap (son coupé à l'ouverture) qui remplace les boutons ⬇ ☀ ⓘ ⚙ ? de l'en-tête (2026-11-27).
- [x] Crédits de l'en-tête allégés (« Conçu par Vivien CAPO · vivien-capo.fr ») et bouton **?** qui ouvre la fenêtre des crédits et licences (2026-11-27).
- [x] Écran indépendant du panneau : même taille sur tous les onglets et activités ; page tenue dans la fenêtre (≥ 720 px de haut), panneau qui défile à l'intérieur s'il est trop haut (2026-11-27).
- [x] Bandeau du spectre compacté (152 → 106 px) : cases des sources dans un menu « Sources sonores ▾ », valeur du marqueur sur la ligne du titre ; échelle des niveaux à la même hauteur, texte du Code du travail dans une bulle ⓘ (2026-11-27).
- [ ] **Prochaine session** : fréquences de référence réparties à gauche et à droite de l'écran (4 + 4, en colonnes) pour rendre la rangée du dessous (≈ 67 px) à l'écran. Attention : aujourd'hui, à 1920×950, l'écran (668×534) est limité par la hauteur, mais la colonne ne fait que 774 px de large ; deux colonnes de ≈ 80 px laisseraient ≈ 586 px de large, donc un écran **plus petit** (586×469). Le gain suppose d'élargir `.wrap` sur les grands écrans (1240 → ≈ 1500 px au-delà de 1700 px de large). À mesurer avant de choisir.
- [x] Page sans défilement à 1080p (fenêtre ≈ 950 px) : en-tête, bandeau du spectre et marge du bas resserrés ; écran 668×534 (2026-11-27). Sur 1366×768 (≈ 650 px visibles), la page fait 720 px et défile un peu ; le mode projection reste conseillé.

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
- [x] Bug de la colonne écrasée sous 860 px (tablette et téléphone, aussi en projection) corrigé (2026-11-27).
- [ ] Idée (rendu du spot plus réaliste) : décroissance exponentielle de la rémanence, léger halo / flou du fond de l'écran, intensité du spot qui pâlit quand le balayage est rapide. Non prioritaire : le rendu actuel suffit pour l'usage pédagogique.
- [ ] Nouvelles activités à ajouter (liste à définir avec Vivien) ; l'accordéon tient jusqu'à environ 10 volets, au-delà prévoir des cartes filtrables (voir la maquette).
  - [ ] Activité « Troubles de l'audition » (surdités, effets du bruit, acouphènes, hyperacousie, protecteurs) : voir `docs/ideas/hearing-disorders-activity.md`.
- [ ] Idée (mode élève, retiré le 2026-11-29) : pouvoir masquer la période T et la fréquence f (affichées « ? », marqueur du spectre caché) pour que les élèves les mesurent sur l'écran. Il existait un bouton œil « T, f » au bout de la ligne des mesures (`hideTF`) ; à reprendre sous une autre forme (réglage enseignant ? mode de l'activité « Calcul de fréquence » ?). Le mode exercice des Activités (`st.exam`) fait déjà ce masquage dans les activités.
- [x] Panneau de droite sans défilement dès 1366 × 768 (2026-11-27).
- [ ] Panneau étroit (fenêtre 861 à 1180 px) : les libellés « Base de temps », « Sensibilité verticale », « Vitesse du balayage » chevauchent leur calibre (colonne fixe de 12,5 em).
- [x] (2026-11-28, repassent) Tests e2e en échec, sans lien avec le panneau : écran 10 × 8 en 1024 × 768 (236 px < 250), « ⚙ Réglages » (`#sSndKinds` non désactivé).

## Plus tard : oscilloscope réaliste (voir `docs/ideas/realistic-oscilloscope.md`)

- [ ] Entrée micro : afficher le son réellement capté.
- [ ] Déclenchement (trigger) : niveau et front, pour stabiliser un signal réel.
- [ ] Deux voies (émis / capté) : retard de propagation, atténuation.
- [ ] Sonomètre intégré au micro, après calibration.
- [x] Boutons de position verticale et horizontale (2026-11-29).
- [ ] Léger bruit de fond sur la trace.
- [ ] Spectre (FFT) du son capté.

## Vers la 1.0.0 (site publié en 0.17.0 ; 1.0.0 après une ou deux séances en classe et les corrections qui en sortent)

- [x] Workflow GitHub Pages qui publie `dist/` après `npm run check` (2026-11-28).
- [x] Créer le dépôt public `anukhar/sonoscope`, pousser `main`, puis Settings → Pages → Source : « GitHub Actions ».
- [x] Polices Barlow embarquées, plus d'appel à Google Fonts (2026-11-28).
- [x] Vitrine du dépôt (README, capture, badges, résumé anglais), releases sur tag, Dependabot (2026-11-28).
- [x] Pousser le tag `v0.17.0` (première release GitHub) (2026-11-28).
- [x] Image d’aperçu générée (`docs/images/social-preview.png`, source `social-preview.html`) (2026-11-28), déposée dans Settings → Social preview.
- [ ] Option : modèles de signalement (issues) en français pour les collègues, ou l'onglet Discussions.
- [ ] Préparer une fiche de retour courte pour noter les problèmes pendant la séance en classe (où, quel appareil et navigateur, ce qui s'est passé, capture).
- [ ] Tester en classe (1 ou 2 séances), corriger, puis publier la 1.0.0.
- [x] (2026-11-29) Firefox sans sortie audio (casque débranché, poste sans carte son) : `ctx.resume()` ne se termine jamais, le bouton reste sur « Son arrêté » sans message. Afficher « ⚠ Son indisponible » après un délai (2 s ?).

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
- [x] Panneau de commande commun aux activités (2026-11-29).
