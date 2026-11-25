# Changelog

Toutes les évolutions notables du projet sont listées ici, de la plus récente à la plus ancienne.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; les numéros de version suivent le principe du [versionnage sémantique](https://semver.org/lang/fr/).

---

## [0.14.0] – 2026-11-25

### Modifié

- Limites du matériel : une fois les deux clics faits, l'écran de l'oscilloscope laisse place au résultat (matériel en orange, mesures en bleu, diagnostic, problématique, tableau des essais) ; le panneau ne garde qu'un rappel.
- Les valeurs des cadres ne sont cachées que dans l'onglet Activités : en le quittant (Générateur, Réglages), elles réapparaissent.
- Téléchargement : refuse explicitement un fichier non autonome (version de développement) au lieu d'enregistrer une page cassée ; message « lance npm run build ».
- Activité Limites du matériel plus lisible : mesures en bleu, matériel choisi en orange plein, textes raccourcis. Pistes d'amélioration notées dans `docs/ideas/limits-activity-improvements.md`.
- Bornes au survol : le repère descend jusqu'au milieu de la barre et chaque valeur est écrite à côté de la barre, centrée verticalement (le nom d'une barre à libellé extérieur est repris dans l'étiquette). Espace de 6 px entre les barres.
- Projection : le panneau occupe toute la hauteur de la page (l'en-tête reste à gauche), les trois boutons (thème, aide, quitter) restent en haut et le reste est centré ; le bouton ⬇ y est masqué.
- Sources de sons et animaux intégrés au bandeau du spectre auditif : cases « Sources de sons » et « Animaux » alignées sur la première ligne, le bas du bandeau se déplie selon les cases (accordéon), une croix en haut le replie. Replié par défaut ; état mémorisé (`gs-frise`).
- Ligne « Horizontal / Vertical » de l'oscilloscope centrée verticalement.

### Corrigé

- Balayage : la boucle d'animation d'une activité s'arrête si une autre activité prend la main (avant, deux boucles pouvaient piloter la fréquence).

### Refactoring

- `dom.js` : helpers `renderList`, `setChecked` et `setDirection` (groupes `aria-checked`, listes générées) utilisés par le générateur, les frises, l'interface et les activités.
- Corrigé : un nom de point contenant des guillemets cassait l'attribut `aria-label` de sa ligne ; les libellés sont posés via `setAttribute` (test e2e ajouté).

- Balayage de fréquence commun extrait dans `src/activities/sweep.js` (utilisé par « Âge de l'oreille » et « Limites du matériel »), testé dans `tests/sweep.test.js`.
- `src/dom.js` : un seul `$(id)` pour tout le projet, qui lève une erreur explicite si l'élément manque (14 copies supprimées).
- `src/lib/hearing.js` : limites d'audition (20 Hz, 20 kHz) et seuils de diagnostic (50 Hz, 16 kHz) en un seul endroit.

### Supprimé

- Mode de niveau CAP / Bac Pro (sélecteur, mémorisation, masquage de l'Audiogramme, rappel ms → s) : l'Audiogramme est toujours visible, la correction du calcul de fréquence n'a plus de rappel.
- Bouton « Afficher les sources et les animaux », frise du bas et sous-onglet « Frises » des Réglages.

---

## [0.13.0] – 2026-11-25

Refonte technique (le comportement ne change pas) et nouvelle présentation des activités en accordéon.

### Ajouté

- Activité **Limites du matériel** (MSP / PSE) : balayage de 20 Hz à 20 kHz (croissant ou décroissant), deux clics (on commence à entendre, on n'entend plus), choix du matériel (haut-parleur du PC, casque, enceinte). Elle compare la bande entendue au domaine audible, pose la problématique « oreille ou matériel ? » et, après un second essai avec un autre matériel, conclut si la limite change avec le matériel.
- **Projet Vite** : `npm run build` produit toujours **un seul fichier** `dist/index.html`, sans dépendance, grâce à `vite-plugin-singlefile`. Commandes : `dev`, `build`, `format`, `lint`, `test`, `test:e2e` et `check` (Prettier, ESLint, Vitest, build, Playwright). Dépôt git, `.gitignore`, `TODO.md`.
- **Sources découpées** (`main.js` passe de 1 866 à 87 lignes, il n'assemble plus que les modules) :
  - moteur : `state.js` (état et étalonnage), `storage.js` (réglages mémorisés), `audio.js` (Web Audio, sans accès au DOM), `generator.js` (fréquence, intensité, forme d'onde, étalonnage, réglages de l'oscilloscope, son), `readouts.js` (mesures du haut, alerte de volume) ;
  - oscilloscope : `scope.js` (dessin), `points-ui.js` (points de mesure : clic, glisser, appui long, clic droit, fenêtre de modification), `noise-tables.js` ;
  - frises : `friezes.js` (spectre, sources et animaux, échelle des niveaux, mini-jauge, cases mémorisées) ;
  - activités, un fichier chacune dans `activities/` : `measure.js`, `age.js`, `sound-or-noise.js`, `exposure.js`, `audiogram.js`, plus `tabs.js`, `common.js` et `index.js` (boutons ■ ↻ et œil communs) ;
  - interface dans `ui/` : `dropdowns.js`, `help.js`, `shortcuts.js`, `theme.js`, `level.js`, `layout.js` (panneaux empilés, onglets, projection), `scope-controls.js`.
- **Logique pure testée** dans `lib/` : `format`, `scales`, `acoustics` (pondération A, bruits, niveau dB(A), règle des 3 dB), `signal`, `waves`, `points`, `friezes`, `readouts`, `shortcuts`, `measure`, `exercises`, `audiogram`, `random` (tirages avec générateur injectable).
- **CSS regroupé par thème en 11 fichiers** dans `styles/` (`tokens`, `base`, `layout`, `controls`, `readouts`, `frises`, `spectrum`, `points`, `activities`, `projection`, `overrides`), importés par `index.css`. Les règles redéfinies à plusieurs endroits sont fusionnées quand rien ne s'interpose ; celles dont l'ordre change le résultat (même propriété, même spécificité, éléments en commun) gardent leur ordre relatif, et `overrides.css` regroupe les règles d'état qui doivent passer en dernier. 19 sélecteurs morts supprimés (classes absentes du HTML et du JS : `.frm`, `.hide-db`, `.hide-fq`, `.marks`, `.ol`, `.shead`, `.vh`, `.bar`, `.zones`, `.steps`, `.ptsbox`, `.pts .scroll`) et une règle vide. Vérifié par comparaison du style calculé et de la géométrie de tous les éléments, `::before` et `::after` compris, sur 20 états et 5 tailles d'écran : 100 sur 100 identiques.
- **Tests** : 143 tests unitaires (Vitest) et 42 scénarios de bout en bout (Playwright, Chromium et Firefox, 84 exécutions) : démarrage sans erreur, préréglages, bruits, saisie de fréquence, raccourcis clavier, menus déroulants, aide, thème, projection, points de mesure, toutes les activités, calibration, frises, niveau CAP mémorisé, accordéon des activités (volet exclusif, clavier, hauteur fixe, tags et scores dans le volet).
- Règles ESLint : `no-var`, `prefer-const`, `eqeqeq`, `no-empty`.
- **Spot de l'oscilloscope** (réglage Oscilloscope) : case « Spot », désactivée au départ. Un point lumineux balaie l'écran de gauche à droite et sa hauteur suit le signal. En **Auto** (par défaut), le balayage dure 1 s et la traînée couvre tout l'écran : on voit l'onde entière (sinusoïde, etc.), plus marquée près du spot. En manuel (0,5 à 10 s par écran), la traînée ne dure que 0,3 s. La base de temps (horizontale) et la sensibilité (verticale) gardent leur case Auto, cochée par défaut. L'animation utilise le **temps réel écoulé** (`requestAnimationFrame`, pas plafonné à 50 ms) : la vitesse est la même sur un écran à 60 ou 120 Hz. Le **ralenti** est affiché sous le réglage (« Ralenti × 200 » : durée affichée ÷ durée réelle, qui vaut 10 × la base de temps). Le choix « **Réel (10 × base de temps)** » donne la vitesse réelle : le balayage, trop rapide pour être suivi, laisse une trace continue, comme sur un vrai oscilloscope. Logique pure dans `lib/spot.js` (6 tests), boucle dans `spot.js`.

### Modifié

- **Activités en accordéon** (variante A de la maquette `docs/previews/computer/activities-layout.html`) : un seul volet ouvert à la fois, regroupés en « Physique du son » (Calcul de fréquence, Son ou bruit ?) et « Santé auditive » (Âge de l'oreille, Bruit et santé, Audiogramme). Remplace les boutons de choix d'activité.
  - L'en-tête porte le titre et les **tags de matière** (PSE, **MSP**, Bac Pro) ; le **score** est dans la partie dépliée.
  - Le volet ouvert **masque les autres** (et les titres de groupe) pour disposer de toute la place. Une **croix ×** dans son en-tête le referme **sans réinitialiser** l'activité (score, question, réglages conservés) et réaffiche la liste. L'écran garde l'état de l'activité courante. Au premier affichage de l'onglet, **aucune activité n'est ouverte** : toute la liste est visible.
  - La hauteur du panneau ne change pas d'un volet à l'autre : l'onglet Activités remplit la cellule au lieu de la dimensionner (503 px comme avant sur grand écran, 640 px sous 860 px de large). Le volet qui s'ouvre se place en haut de la liste et tient entièrement dans la cellule.
  - Accessibilité : en-têtes `button` avec `aria-expanded` et `aria-controls`, croix avec `aria-label` ; ↑ ↓ Début Fin passent d'un en-tête à l'autre.
  - En CAP, le volet Audiogramme est masqué ; s'il était ouvert, « Bruit et santé » s'ouvre à la place.
- **Plus de `catch` vide** : les réglages mémorisés passent par `storage.js`, qui signale dans la console un stockage indisponible ou un réglage illisible ; le son indisponible et le plein écran refusé sont aussi signalés.
- **Erreurs explicites** pour les entrées invalides : fréquence ou intensité non numérique (`setF`, `setA`), niveau inconnu, taille de FFT, type de bruit, temps ou indice de point, profil d'audiogramme, signal inconnu, réponse invalide. La fréquence n'est plus remplacée en silence par 10 Hz.
- `var` remplacé par `const`, code mort retiré, code mis en forme par Prettier (tabulations, guillemets simples).
- Rendu comparé à l'original sur 5 écrans : identique, sauf environ 35 pixels de contour (écart ≤ 4 %) en thème clair, dus à la minification du CSS.
- Changelog de la 0.12.0 regroupé par thème.
- **Numérotation** : le projet n'est pas encore en ligne, les versions suivent donc 0.x (l'ancienne série 1.0.0 à 1.2.1 devient 0.10.0 à 0.12.1). La version 1.0.0 sera celle de la mise en ligne.

### Corrigé

- Calcul de fréquence : une réponse négative affiche « Saisis d'abord ta fréquence en hertz » (sans cette correction, la refonte aurait levé une erreur).

## [0.12.0] – 2026-11-24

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

## [0.11.1] – 2026-11-24

### Modifié

- **Nouveau nom : Sonoscope**, avec l'accroche « Enfin un générateur de son qui fera du bruit » et le sous-titre « PSE · Sciences · CAP / Bac Pro · Lycée professionnel ».
- **Mesures à position fixe** : Période, Domaine, Hauteur, Niveau, Horizontal et Vertical gardent leur place quelles que soient les valeurs (largeur réservée, chiffres à chasse fixe). En projection sur écran étroit, l'étiquette passe au-dessus de la valeur.
- **Aide souris** déplacée sous l'écran, alignée avec Horizontal et Vertical.
- **En-tête plus compact** : marges du haut réduites, l'oscilloscope gagne 22 px.
- **Logo** : un petit écran d'oscilloscope avec une sinusoïde, devant le titre et comme icône d'onglet du navigateur.
- **Choix du niveau** déplacé en haut du panneau de droite, plus visible (y compris en projection), CAP en premier, présenté comme les autres sélecteurs.

## [0.11.0] – 2026-11-24

### Ajouté

- **Choix du niveau Bac Pro / CAP** sous le bouton Projection, mémorisé dans le navigateur. En CAP : audiogramme masqué, oscilloscope en automatique, rappel de la conversion ms → s.
- README : repères pour la PSE en CAP (module B4) et pour la physique-chimie en 2nde Bac Pro et en CAP (module Acoustique).

### Modifié

- Nom de l'auteur affiché en vert (Vivien CAPO) ; liens en bleu ; légende de l'axe vertical centrée sur l'oscilloscope.

---

## [0.10.0] – 2026-11-24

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
