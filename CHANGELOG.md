# Changelog

Toutes les évolutions notables du projet sont listées ici, de la plus récente à la plus ancienne.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; les numéros de version suivent le principe du [versionnage sémantique](https://semver.org/lang/fr/).

---

## [1.2.1] – 2026-11-25

### Ajouté

- **Tests automatiques** : 39 tests unitaires (Vitest : mise en forme, échelles, acoustique, activités) et 8 tests de bout en bout (Playwright, Chromium et Firefox : démarrage sans erreur, préréglages, onglets, activités, niveau CAP, thème, projection).
- **Script `npm run check`** : Prettier, ESLint, Vitest, build, Playwright.

### Ajouté

- **Modules `src/state.js`, `src/storage.js`, `src/audio.js`** : état partagé et étalonnage ; accès au stockage du navigateur ; moteur audio (Web Audio) sans accès au DOM.
- **23 tests unitaires** (stockage, état, audio avec un faux `AudioContext`) et **4 tests de bout en bout** (balayage « Âge de l'oreille », niveau CAP mémorisé).
- Règles ESLint : `no-var`, `prefer-const`, `eqeqeq`, `no-empty`.

### Ajouté

- **Modules de l'oscilloscope** : `src/scope.js` (dessin de l'écran : grille, trace, trace mémorisée, points de mesure), `src/points-ui.js` (clic, glisser, appui long, clic droit, fenêtre de modification), `src/lib/points.js` (noms, ajout, suppression, géométrie), `src/noise-tables.js` (bruits précalculés), `signalAt` dans `src/lib/signal.js`, `fmtU` dans `src/lib/format.js`.
- **Tests** : 20 tests unitaires (points, signal, dessin de l'écran avec un contexte 2D factice) et 6 tests de bout en bout des points de mesure (placer, 4 au plus, glisser, renommer, supprimer, saisir un temps, tout effacer).
- Erreurs explicites : temps de point invalide, indice hors limites, largeur ou durée invalide, taille ou réglage invalide de l'écran.

### Ajouté

- **Frises** : `src/friezes.js` (spectre, frise des sources et des animaux, échelle des niveaux, mini-jauge, cases mémorisées) et `src/lib/friezes.js` (données, dégradé, barres éclairées, phrase de durée équivalente).
- **Activités**, un module par activité dans `src/activities/` : `measure.js` (Calcul de fréquence), `age.js` (Âge de l'oreille), `sound-or-noise.js`, `exposure.js`, `audiogram.js`, `tabs.js` (sous-onglets), `common.js` (boutons de réponse, retour, score), `index.js` (boutons ■ ↻ et œil communs).
- **Logique pure** : `lib/measure.js` (correction, solution), `lib/audiogram.js` (tirage et SVG), `lib/random.js` (tirages avec `rnd` injectable), `lib/waves.js` (familles et noms des signaux), retours de correction dans `lib/exercises.js`.
- **Tests** : 35 tests unitaires de plus (129 au total) et des tests de bout en bout de toutes les activités, de la calibration, des frises et de la vérification de réponse (46 exécutions sur Chromium et Firefox).

### Corrigé

- Calcul de fréquence : une réponse négative affiche maintenant « Saisis d'abord ta fréquence en hertz » au lieu de lever une erreur.

### Modifié

- `main.js` passe de 1 866 à 616 lignes : il ne garde que le générateur, les réglages, l'interface (thème, menus déroulants, aide, onglets, projection, raccourcis) et l'assemblage des modules.
- `st.nm`, `st.pending` et `st.sweep` sont déclarés dans `src/state.js`.
- Rendu vérifié identique à l'original, sauf une trentaine de pixels de contour (écart ≤ 4 %) en thème clair, dus à la minification du CSS.

### Modifié

- **Plus de `catch` vide** : les réglages mémorisés (thème, niveau, frises, étalonnage) passent par `storage.js`, qui signale dans la console un stockage indisponible ou un réglage illisible. Le son indisponible et le plein écran refusé sont aussi signalés dans la console.
- `var` remplacé par `const` ; `setProj` attend la fin du plein écran avant de redessiner.
- `main.js` ne contient plus l'état, le stockage ni le moteur audio ; il appelle `audio.start/stop/applyFrequency/applyLevel/applyWave/rampFrequency/holdFrequency`.

- **Projet Vite** : `index.html` est découpé en sources (`index.html`, `src/style.css`, `src/main.js`, `src/lib/*.js`). Le build (`npm run build`) produit toujours **un seul fichier** `dist/index.html`, sans dépendance, grâce à `vite-plugin-singlefile`. Rendu vérifié identique au pixel près (5 écrans comparés avant et après).
- La logique pure sort de `main.js` vers `src/lib/` : `format.js`, `scales.js`, `acoustics.js` (pondération A, bruits, niveau dB(A), règle des 3 dB), `signal.js`, `exercises.js` (tranches d'âge, jugement de la fréquence, audiogrammes, durées). Le comportement ne change pas.
- Les erreurs d'entrée de ces fonctions sont explicites (taille de FFT, type de bruit, réponse ou fréquence invalide).
- Code mort retiré (variables et constantes inutilisées).
- Code mis en forme par Prettier (tabulations, guillemets simples).
- Changelog de la 1.2.0 regroupé par thème (fin des entrées redondantes ou remplacées).
- Ajout d'un dépôt git, d'un `.gitignore` et d'un `TODO.md`.

## [1.2.0] – 2026-11-24

### Ajouté

- **Niveau sonore (intensité)** : même libellé sur le curseur et sur la mesure, pour relier le vocabulaire de la PSE et celui de la physique-chimie. Signe ≈ et mention « niveau estimé » tant que le son n'est pas calibré au sonomètre.
- **Alerte au-delà de 85 dB(A)** pendant que le son joue, pour vérifier le volume de la salle.
- **Tablette** : appui long sur un point pour le modifier ou le supprimer ; l'aide affichée s'adapte (« Toucher » / « Appui long »).
- **Fréquence f** à côté de la période T au-dessus de l'écran ; les cinq mesures (T, f, domaine, hauteur, niveau) sont toujours visibles, étiquettes au-dessus des valeurs.
- **Fréquence secrète** : champ masqué (••• Hz) en tête de Calcul de fréquence et dans le Générateur quand les valeurs sont cachées, pour choisir le son de l'exercice sans que la classe le voie.
- **Mode d'emploi** : rubrique « Expérience de base : comparer deux sons » (Mémoriser la trace).

### Modifié

**Mesures et repères**

- « Domaine (spectre) », « Hauteur (grave / aigu) » et « Niveau sonore (intensité) » : les deux vocabulaires (PSE et physique-chimie) sont affichés ; « Hauteur » évite la confusion avec l'amplitude.
- Mini-jauge sous Niveau sonore (seuils 80-85-87 dB(A)), toujours visible, avec un repère.
- Repères identiques partout : un trait bleu entre deux triangles opposés (fréquence jouée, niveau tiré dans Bruit et santé). Valeur des repères du haut agrandie (19 px, 22 px en projection).

**Frises**

- **Bandeau « Spectre auditif »** en permanence au-dessus de l'oscilloscope, de la même hauteur que la frise du bas : infrasons / audibles / ultrasons, bornes **20 Hz** et **20 kHz** en gras, repère **10 kHz**, position de la fréquence jouée (cachée avec les valeurs). Il remplace la mini-jauge du domaine.
- **Échelle des niveaux sonores** seulement dans **Bruit et santé**, à la place du bandeau (sans que l'écran bouge), avec le niveau tiré ; la case des réglages est retirée.
- **Frise du bas** : la bande Infrasons / Audibles / Ultrasons, en double, est retirée ; sources de sons et animaux sur demande (« Afficher les sources et les animaux »), en affichage normal comme en projection, où l'oscilloscope prend la place libérée.

**Activités**

- **Valeurs cachées automatiquement** à l'ouverture de l'onglet Activités ; seul l'œil les révèle.
- **Boutons communs** (Calcul de fréquence, Son ou bruit ?, Durée d'exposition, Audiogramme) : **aléatoire** (nouveau son ou nouvelle question), **œil** (révéler ou cacher sans compter de point), **■**, **↻**. Le « Mode exercice » de Calcul de fréquence disparaît. Âge de l'oreille garde seulement ■ et ↻.
- **■ Arrêter** retiré de Calcul de fréquence, Durée d'exposition et Audiogramme (doublon du bouton du son).
- **Audiogramme** devient une activité à part (Bac Pro) ; le sous-onglet « Durée d'exposition », en doublon, est supprimé.
- **Calcul de fréquence** : 4 points au plus (＋ grisé, message au 5ᵉ clic) ; la correction montre la méthode sur plusieurs périodes (n × T, puis ÷ n).
- **Âge de l'oreille** : « Montée / Descente » renommés « Croissant / Décroissant ».
- **Son ou bruit ?** : « bruit » précisé au sens physique ; la correction rappelle la définition PSE (son gênant).

**Oscilloscope**

- Base de temps et sensibilité en **Auto par défaut**, en Bac Pro comme en CAP.

### Corrigé

- **Calcul de fréquence** : avec beaucoup de points, seule la liste défile ; le panneau et l'écran ne s'agrandissent plus.
- **Calcul de fréquence** : ↻ ne révèle plus les valeurs cachées ; seul l'œil les révèle.

## [1.1.1] – 2026-11-24

### Modifié

- **Nouveau nom : Sonoscope**, avec l'accroche « Enfin un générateur de son qui fera du bruit » et le sous-titre « PSE · Sciences · CAP / Bac Pro · Lycée professionnel ».
- **Mesures à position fixe** : Période, Domaine, Hauteur, Niveau, Horizontal et Vertical gardent leur place quelles que soient les valeurs (largeur réservée, chiffres à chasse fixe). En projection sur écran étroit, l'étiquette passe au-dessus de la valeur.
- **Aide souris** déplacée sous l'écran, alignée avec Horizontal et Vertical.
- **En-tête plus compact** : marges du haut réduites, l'oscilloscope gagne 22 px.
- **Logo** : un petit écran d'oscilloscope avec une sinusoïde, devant le titre et comme icône d'onglet du navigateur.
- **Choix du niveau** déplacé en haut du panneau de droite, plus visible (y compris en projection), CAP en premier, présenté comme les autres sélecteurs.

## [1.1.0] – 2026-11-24

### Ajouté

- **Choix du niveau Bac Pro / CAP** sous le bouton Projection, mémorisé dans le navigateur. En CAP : audiogramme masqué, oscilloscope en automatique, rappel de la conversion ms → s.
- README : repères pour la PSE en CAP (module B4) et pour la physique-chimie en 2nde Bac Pro et en CAP (module Acoustique).

### Modifié

- Nom de l'auteur affiché en vert (Vivien CAPO) ; liens en bleu ; légende de l'axe vertical centrée sur l'oscilloscope.

---

## [1.0.0] – 2026-11-24

Première version complète, prête pour un essai en classe.

### Ajouté

- **Auteur et licences** affichés sous le titre et dans le mode d'emploi (code MIT, contenus CC BY-NC 4.0) ; fichier `LICENSE`.
- **Mode d'emploi complet** ouvert directement par le bouton ⓘ : démarrage, raccourcis clavier, onglets, points de mesure, activités, code couleur, limites.
- Boutons **■ Arrêter** (score conservé) et **↻ Réinitialiser** dans chaque activité.
- Fréquence affichée après la réponse dans « Son ou bruit ? ».

### Modifié

- Audiogramme : légende « audition normale » placée hors du graphique pour ne plus gêner les courbes.

---

## [0.9.0] – 2026-11-24

### Ajouté

- Activité **Audiogramme** (dans « Bruit et santé ») : audiogramme fictif à lire, avec conduction aérienne (trait plein, points rouges) et conduction osseuse (pointillés, points bleus).
- Activité **Son ou bruit ?** : signal mystère à reconnaître à l'oreille, **écran masqué** pendant la question.
- Activité **Durée d'exposition** : règle des 3 dB, niveau tiré affiché sur l'échelle des dB mais **jamais joué**.
- Regroupement « Durée d'exposition » et « Audiogramme » sous **Bruit et santé**.

### Modifié

- Audiogramme : réponses ramenées à **audition normale, surdité de transmission, surdité de perception** ; la surdité due au bruit (encoche à 4 kHz) est classée comme surdité de perception.
- Audiogramme : axe vertical renommé « Seuil d'audition (dB HL) » ; corrections rédigées en « seuils élevés » et « courbes superposées ou écartées » pour éviter la confusion liée à l'axe inversé.
- Audiogramme : la conduction osseuse ne peut plus passer sous la conduction aérienne.

### Supprimé

- Profil « presbyacousie » et réponse « traumatisme sonore » de l'audiogramme.

---

## [0.8.0] – 2026-11-24

### Ajouté

- **Thème clair** au choix (bouton ☀ / ☾), mémorisé dans le navigateur.
- **Code couleur** cohérent : orange pour les réglages, bleu pour les mesures, gris pour les noms, vert et rouge pour les états.
- Mesures en très gros caractères en projection, avec le niveau sonore.

### Modifié

- **Panneau compact** à hauteur fixe, sans défilement ; zone de l'oscilloscope à la même hauteur.
- Onglets principaux en texte souligné au survol et à l'état actif.
- Onglets et boutons sélectionnés en orange ; cases à cocher et listes déroulantes redessinées au style de l'application.
- Mesures (période, domaine, hauteur) affichées sur une ligne au-dessus de l'écran.
- Aide à la souris placée en haut à droite de l'écran.
- Taille minimale des textes portée à 15 px (16 px en projection).

### Supprimé

- Avertissement permanent sur le volume (repris dans le mode d'emploi).
- Panneau escamotable en projection (essayé puis retiré : le panneau reste toujours visible).

---

## [0.7.0] – 2026-11-24

### Ajouté

- **Points de mesure** : clic gauche pour placer ou déplacer, clic droit pour renommer, modifier le temps ou supprimer.
- Coordonnées affichées à côté de chaque point en notation française **A(t ; u)**, axes nommés t (ms) et u (u.a.).
- Liste des points modifiable (nom, temps) dans l'activité « Calcul de fréquence ».
- Vérification de la fréquence calculée par l'élève et correction détaillée.

### Modifié

- Calcul du Δt et de la fréquence retiré du tableau des points et confié à l'élève.
- Onglet « Fréquence » renommé **Calcul de fréquence**.

---

## [0.6.0] – 2026-11-24

### Ajouté

- **Bruits colorés** : brun, bleu, violet et gris, en plus du blanc et du rose, générés sur la bande audible et estimés en dB(A).
- **Raccourcis clavier** : Espace, flèches (avec Maj), P, Échap.
- Sous-onglets dans **Générateur** (son pur, son complexe, bruit), **Réglages** (oscilloscope, niveau, frises) et **Activités**.
- Fréquences de référence classées en infrasons, audibles et ultrasons, la fréquence jouée étant surlignée.

### Modifié

- Calibration et choix des frises déplacés dans l'onglet Réglages.
- Champ de fréquence en Hz, sans flèches, au style des autres champs.

---

## [0.5.0] – 2026-11-24

### Ajouté

- **Échelle des niveaux sonores** (0 à 130 dB(A)) avec les seuils du Code du travail et la durée d'exposition équivalente.
- **Bruit blanc et bruit rose** pour distinguer bruit et son.
- Intensité en **dB(A)** avec pondération A et **calibration au sonomètre**.
- Frises en pleine largeur, affichables ou non par cases à cocher.

---

## [0.4.0] – 2026-11-24

### Ajouté

- **Mode projection** plein écran.
- Onglets Générateur / Réglages / Activités.
- Réglage manuel ou automatique des sensibilités horizontale et verticale.
- Sources d'infrasons et d'ultrasons sur la frise des fréquences.

### Modifié

- Interface en fond sombre harmonisé.

---

## [0.3.0] – 2026-11-24

### Ajouté

- **Frise des fréquences** animée (échelle logarithmique) avec les plages d'audition de plusieurs animaux.
- Test de l'**âge de l'oreille** (balayage de 8 à 20 kHz), avec des repères d'âge issus d'une étude publiée (Wang et al., 2021).

---

## [0.2.0] – 2026-11-24

### Ajouté

- Fréquences de référence : 10 Hz, 20 Hz, 320 Hz, 440 Hz, 2 kHz, 15 kHz, 20 kHz, 22 kHz.

---

## [0.1.0] – 2026-11-24

### Ajouté

- Première version : générateur de son (fréquence et amplitude réglables, formes sinusoïdale, triangulaire, carrée et en dent de scie) et oscilloscope gradué.
- Curseurs de mesure, mode exercice et son mystère.
