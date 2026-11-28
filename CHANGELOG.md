# Changelog

Toutes les évolutions notables du projet sont listées ici, de la plus récente à la plus ancienne.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; les numéros de version suivent le principe du [versionnage sémantique](https://semver.org/lang/fr/).

---

## [0.17.0] – 2026-11-28

### Ajouts

- **Publication sur GitHub Pages** (`.github/workflows/deploy.yml`) : à chaque push sur `main`, `npm run check` complet (Chromium et Firefox) puis publication de `dist/` ; rien n'est publié si le check échoue. Adresse : https://anukhar.github.io/sonoscope/.
- **Crédits et licences** : liens vers le site en ligne et le code source (github.com/Anukhar/sonoscope).
- **Menu** : entrée « Code source (GitHub) ↗ » entre Crédits et Télécharger (nouvel onglet). Pas d'icône dans l'en-tête, gardé à ☰ Menu et Projection.
- **Polices Barlow embarquées** (`src/fonts/`, `src/styles/fonts.css`) : plus aucun appel à Google Fonts, donc aucune adresse IP d'élève transmise à un tiers (RGPD) et le même affichage hors ligne. 5 fichiers (Barlow 400, 500, 600 ; Semi Condensed 600, 700) réduits au latin et sans hinting avec `pyftsubset` : 113 ko au lieu de 300 ko, intégrés en `data:` au build (`dist/index.html` : 169 → 320 ko, 50 → 165 ko compressé). Licence SIL OFL 1.1 jointe (`src/fonts/OFL.txt`), citée dans Crédits, README et LICENSE. CSP resserrée : `font-src 'self' data:`, plus de domaine Google. Tests : aucune requête hors du site, les 5 polices se chargent.

### Modifié

- **En-tête** : « Conçu par Vivien CAPO » sans le lien vers vivien-capo.fr, qui reste dans Crédits et licences.

### Décisions

- **1.0.0 après un premier usage en classe**, pas dès la mise en ligne : la 1.0.0 marque une version éprouvée (une ou deux séances, corrections faites).
- Branche principale renommée `master` → `main`.
- Dépôt public sous le compte GitHub `anukhar` (nom réel affiché dans le profil, pas de second compte).

### Corrigé

- **CI** : carte son virtuelle (PulseAudio, sortie muette) dans le workflow ; sans elle, Firefox ne termine jamais `AudioContext.resume()` sur la machine GitHub et 8 tests e2e où le son démarre échouaient.
- **CI** : actions GitHub passées aux versions sous Node.js 24 (checkout v7, setup-node v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5) ; Node.js 20 est abandonné sur les machines de GitHub.
- **LICENSE** : le périmètre du code sous MIT couvre `index.html`, `src/`, `tests/` et les fichiers de configuration (il ne citait que `index.html`).
- Test e2e de la projection aligné sur le nouvel en-tête : ☰ Menu en haut à gauche, Projection en haut à droite.

## [0.16.0] – 2026-11-27

### Ajouts

- **Menu ☰ / Échap** : une fenêtre plein écran par-dessus l'application regroupe Paramètres, Mode d'emploi, Crédits et licences, thème, téléchargement et le rappel des raccourcis (masqué sur écran tactile). Texte seul, façon menu de jeu, colonne alignée à gauche sur un voile noir de 75 % à 25 % vers la droite avec un léger flou ; au survol, un surlignement se déploie doucement à partir de la première lettre (aucun décalage). ↑ ↓ Début Fin naviguent dans le menu. Seules la croix (en haut à droite de la fenêtre), Reprendre et Échap le ferment : un clic à côté ne le ferme pas. Le **son est coupé** à l'ouverture (bruits des commandes compris, démarrage en attente annulé) et repris à la fermeture s'il jouait ; un balayage « Âge de l'oreille » en cours est interrompu, pas relancé. Paramètres (ex-Réglages), Mode d'emploi et Crédits s'ouvrent **par-dessus le menu**, qui reste ouvert dessous : Échap ou ✕ ramène au menu, le son reste coupé ; le clic d'essai du volume reste audible. L'en-tête ne garde que **☰ Menu** (en haut à gauche ; au bord gauche de la fenêtre dès 1500 px de large, à gauche du titre en dessous) et **Projection** (en haut à droite) : les 5 boutons ronds et l'aide-mémoire ⓘ sont supprimés ; le thème n'est plus que dans le menu. `Échap` ouvre le menu en dernier recours, après les fenêtres, saisies, listes et la projection ; flèches et Espace inactifs derrière lui. L'aide est mise à jour.

### Modifié

- **Vocabulaire GBF** : le réglage en % du générateur est une **amplitude** de tension (commentaires, tests, message d'erreur de `setA`) ; « intensité » ne désigne plus que le niveau sonore en dB(A). L'aide précise qu'un vrai GBF règle l'amplitude et que amplitude ÷ 2 = −6 dB. Aucun calcul modifié.
- **Écran au format d'un vrai oscilloscope** : grille 10 × 8 à carreaux carrés (format 5:4) dans tous les modes et à toutes les tailles. L'écran prend la plus grande taille 10:8 qui tient dans la place libre ; il est entouré d'une **façade** sombre d'épaisseur régulière (14 px, couleur `--bezel`) et la place restante garde la couleur du panneau, au lieu d'une grille étirée. En projection, la hauteur fixe (`52vh`, `40vh` sur mobile) est supprimée : sur 1920×1080, l'écran passe de 1480×562 (carreaux 2,1 fois plus larges que hauts) à 793×635.

- **En-tête** en grille : « Conçu par Vivien CAPO · vivien-capo.fr » aligné à droite sous les boutons, sur la même ligne que le sous-titre (dessous, à gauche, sous 860 px). Sous-titre complété : « PSE · Sciences · Lycée professionnel · CAP et Bac Pro ».
- **Bouton ?** à côté des boutons de l'en-tête : fenêtre « Crédits et licences » (auteur, code sous licence MIT, contenus pédagogiques sous CC BY-NC 4.0), fermée par ✕, un clic à côté ou Échap.
- **Page tenue dans la fenêtre** sur ordinateur (au moins 720 px de haut, sinon elle défile) : l'écran prend la hauteur restante, **indépendamment du panneau**. Il ne change plus de taille en passant à l'onglet Activités (la « fréquence cachée » agrandissait le panneau, donc l'écran) ni dans « Bruit et santé ». Le panneau défile à l'intérieur s'il est trop haut. Les fréquences de référence gardent leur place en fréquence cachée.
- **Bandeau du spectre compacté** (152 → 106 px) : les 4 cases des sources passent dans un menu « Sources sonores ▾ », la valeur du marqueur s'affiche sur la ligne du titre. L'échelle des niveaux (« Bruit et santé ») a la même hauteur ; le texte du Code du travail (80, 85, 87 dB(A)) est dans une bulle ⓘ. Les menus se ferment par un clic à côté ou Échap.
- Espace entre Fréquence et Niveau sonore resserré (la réserve de hauteur pour la description d'un bruit est supprimée).
- **Panneau de droite à la hauteur du cadre de l'écran** (il défile à l'intérieur si besoin) : titres « Générateur (GBF) » et « Oscilloscope » centrés ; ▶ Démarrer sur sa ligne, onglets dessous ; **Calibration** (avec ✕ et la valeur) sous le curseur du niveau sonore, dans le Générateur ; **Mémoriser Tracé (0 / 2)** en bas de la section Oscilloscope ; curseurs, cases et espacements resserrés ; consigne de la fréquence cachée sur une ligne ; plancher de l'onglet Activités abaissé (31,5 → 27 rem).
- **Calibré** : une fois la calibration faite, le bouton affiche « Calibré » en orange, la croix ✕ à côté l'efface, la valeur mesurée suit.
- **Fréquences de référence** : 20 Hz, 320 Hz, 440 Hz, 4 kHz, 15 kHz, 20 kHz (10 Hz et 22 kHz supprimés, 100 Hz → 320 Hz, 1 kHz → 4 kHz). Un bouton n'est enfoncé qu'après un clic dessus, plus quand la fréquence lui correspond par le curseur, la saisie ou une activité. **Même comportement pour les niveaux de référence** (Silence, 30 dB, 60 dB…).
- **Bouton du son simplifié** : voyant + « ▶ Démarrer le son » / « ■ Arrêter le son » (plus de doublon « Son arrêté » + « Démarrer », plus de pastille) ; le voyant porte l'état, l'état écrit reste lu par les lecteurs d'écran ; « ⚠ Son indisponible » si l'audio échoue.
- **Curseur de fréquence arrondi** à un nombre entier de hertz d'au plus 3 chiffres significatifs (au hertz sous 1 kHz, à 10 Hz jusqu'à 10 kHz, à 100 Hz au-delà) : la fréquence jouée est celle affichée et f = 1 / T tombe juste. Saisie au crayon, boutons de référence et balayages inchangés. Base de temps et sensibilité gardent leurs crans par calibre ; niveau sonore au pas de 1 dB.
- **Projection** : les boutons de l'en-tête restent en haut à droite, comme hors projection (ils ne passent plus dans le panneau) ; la frise prend toute la largeur, au-dessus de l'écran et du panneau ; le panneau n'est plus fixé sur toute la hauteur de la fenêtre : il est à côté de l'écran, à la hauteur de son cadre, les deux centrés ensemble. Sur petit écran (une colonne), chaque bloc garde sa hauteur naturelle et la page défile (l'oscilloscope débordait sur le panneau).
- **Boutons de référence alignés** : fréquences et niveaux commencent à la même rangée (premier bouton à la même hauteur), légendes sur une même rangée ; grille ramenée à 6 rangées. Espace sous les titres « Générateur (GBF) » et « Oscilloscope » (6 px).
- Sous-titre : « PSE · Sciences · Lycée professionnel · CAP · Bac Pro ».
- **Thème clair par défaut** (le sombre reste mémorisé s'il a été choisi).
- Affichage de la courbe : **Tracé / Spot / Spot / Tracé** (au lieu de « Spot (balayage animé) » et « Les deux »), sur une ligne.

### Corrigé

- **Boîtiers en relief, comme de vrais appareils** : le Générateur (GBF), l'Oscilloscope et le bloc de l'écran sont chacun dans un boîtier arrondi (dégradé, liseré clair en haut, ombre portée, titre gravé), en thème clair et sombre (jetons `--dev-*` et `--rail`). L'écran est en retrait dans sa façade (ombre intérieure, chanfrein, léger reflet de vitre). Au-delà de 1180 px de large, les boutons de référence sont posés dans des réglettes en creux.
- **Mesure « Domaine (spectre) » retirée** de la ligne des mesures : elle répétait le spectre (Infrasons / Audibles / Ultrasons), où le marqueur montre déjà le domaine. Le nom d'un bruit reste affiché sous la fréquence (« Bruit rose : … »). `readoutTexts` ne renvoie plus que T, F et H.
- **Bouton « Masquer T et f » remplacé par un œil « T, f »** au bout de la ligne des mesures (œil barré quand T et f sont masquées). Il ne prend plus de place à côté de l'écran, qui gagne en taille sur les petites fenêtres. Aperçu avant / après : `docs/previews/computer/instrument-casing.html`.
- **Projection** : le bandeau du spectre n'a plus de bande vide en bas (41 → 9 px, comme hors projection). Sa hauteur passe de 142 à 110 px, une valeur d'avant le resserrement du bandeau ; le spectre et l'échelle des niveaux gardent la même hauteur. En fenêtre moyenne (861 à 1180 px), la frise touchait l'écran : une ancienne règle d'`overrides.css` remettait l'écart à 0. Elle est supprimée et l'écart revient à 12 px. Un test e2e vérifie les deux en 1180×820 et en 1366×650.
- **Sécurité** : l'étalonnage (`gs-cal4`) et les cases des frises (`gs-frise`) relus dans le navigateur passent par des parseurs stricts (`src/lib/stored.js` : clés connues, types et bornes, erreur sinon, puis valeur par défaut avec avertissement). Avant, n'importe quel objet contenant `sine` était accepté tel quel.
- **Sécurité** : CSP dans `index.html` (rien d'externe hormis Google Fonts ; `'unsafe-inline'` imposé par le build en fichier unique). Règle ESLint qui signale tout `innerHTML`, `outerHTML` ou `insertAdjacentHTML` dans `src/`. Les 14 usages existants sont vérifiés (gabarits constants ou nombres formatés, aucune saisie) et marqués comme acceptés. `no-implied-eval` et `no-new-func` sont activées.
- Sous 860 px de large, la colonne de l'écran s'écrasait (282 px sur tablette en portrait, **0 px sur téléphone**, aussi en projection) : le bandeau du haut (`.bench.dbt`) passe désormais lui aussi en une colonne.

### Décisions

- Référence retenue : l'oscilloscope analogique de lycée (10 × 8 divisions de 1 cm, 5 sous-graduations sur les axes). Pas de taille physique de 1 cm par division (impossible à garantir sur écran ou au projecteur). La lecture se fait en divisions.
- Cible « sans défilement » : écran 1080p (fenêtre ≈ 950 px de haut). Sur 1366×768, petit défilement accepté ; projection conseillée.
- Panneau de droite : hauteur du cadre de l'écran ; sans défilement en 1920 × 1080, petit défilement accepté en 1366 × 768 (≈ 70 px) pour garder les titres et Démarrer sur sa ligne. Le bandeau du spectre garde toute la largeur (lisibilité de la frise). Test e2e : même hauteur que le cadre de l'écran et pas de défilement en 1920 × 1080, sur les deux onglets.
- Test e2e `tests/e2e/screen-size.spec.js` : carreaux carrés à ±2 % et largeur minimale (250 px, 150 px en projection), à 3 tailles de fenêtre, en mode normal et en projection ; taille identique sur Instrument, Activités et « Bruit et santé ». Tests adaptés : cases des sources ouvertes par le menu, clic droit « dans le vide » loin du point posé (écran plus petit en 1280×720).

## [0.15.0] – 2026-11-26

### Ajouté

- **Valeurs modifiables** : un clic sur la fréquence ou le niveau sonore ouvre un champ ; Entrée ou un clic ailleurs valide (curseur et oscilloscope suivent), Échap annule, un texte non numérique est ignoré. « 2k » ou « 1,5 kHz » acceptés pour la fréquence ; le niveau visé est converti en intensité (`src/lib/typed.js`, `src/ui/inline-edit.js`). Le champ numérique en Hz sous le curseur est supprimé (redondant). Un **crayon ✎** signale les valeurs modifiables (masqué pour un bruit ou un ultrason). Les valeurs réglées restent **orange** et les valeurs lues ou mesurées **bleues** (essai en bleu abandonné : on ne distinguait plus la consigne de la lecture). La liste du type de signal affiche la famille (« Son pur · Sinusoïde », « Bruit · Rose »).

### Modifié

- Panneau en deux onglets, **Instrument** et **Activités** : l'onglet Réglages disparaît. Dans Instrument : signal, fréquence, niveau, puis le bloc **Oscilloscope** (Base de temps (horizontal), Sensibilité verticale, Spot (balayage animé), Vitesse du balayage : termes de l'ancienne interface) et le bouton de calibration.
- Base de temps, sensibilité et vitesse du spot : **curseurs à crans** (un cran par calibre, valeur à droite ; dernier cran du spot = vitesse réelle) au lieu des menus déroulants. Module `src/ui/dropdowns.js` supprimé.
- Base de temps et sensibilité **réglées à la main par défaut** (1 ms/div, 0,5 u.a./div), comme sur un vrai oscilloscope ; Auto reste disponible.
- **Fréquences de référence** sous l'écran, en une rangée de 8 boutons de même taille, sans classement infrasons / audibles / ultrasons.
- **Tracés mémorisés** : 2 au plus, couleur tirée au hasard parmi orange, rose violacé et blanc (palette d'Okabe et Ito, lisible par les daltoniens, distincte du vert de la trace et du bleu des points), tirets pour le premier et points pour le second. **Légende** en haut à gauche de l'écran (fréquence, type de son complexe ; « ? » quand les valeurs sont cachées), ✕ pour un tracé, ✕ de l'en-tête pour tous. Un seul bouton « Mémoriser le tracé (n / 2) », qui devient « Effacer les tracés » une fois plein, masqué pour un bruit. Le bouton « Tout effacer » disparaît.
- Entrer dans l'onglet Activités **vide l'écran** (tracés et points de mesure).
- **Calibration au sonomètre** dans une fenêtre ouverte par un bouton ; la valeur lue s'affiche en bleu à droite du bouton (« – dB(A) » sans mesure). Clé de stockage `gs-cal4` : les calibrations antérieures (sans valeur lue) sont à refaire.
- **Type de signal** : une liste déroulante groupée par famille (Son pur / Son complexe / Bruit, en vert comme la sinusoïde), sur la ligne du libellé, au lieu des boutons famille + variante.
- **Affichage** de la courbe par 3 boutons radio, **Tracé** (par défaut), **Spot (balayage animé)** ou **Les deux** (le spot avance sur le tracé estompé), à la place de la seule case Spot. Les boutons radio évitent un écran vide (ni tracé ni spot). État `st.trace` / `st.spot`, couches calculées par `screenLayers` (`src/lib/spot.js`).
- **Ralenti × n supprimé** sous la vitesse du balayage (information secondaire) ; le dernier cran affiche « Réelle ». `slowdown` et `realSweep` supprimés.
- Valeur de calibration **à droite du bouton**, toujours en bleu, avec une croix ✕ qui efface la calibration du type de signal joué (`clearCal`). Dans la fenêtre, le lien « Annuler la calibration » disparaît : le champ garde la dernière valeur saisie (remplacée par une nouvelle mesure) et une croix le vide. `resetCal` supprimé. Fenêtre aérée : champ plus large, bouton Calibrer à droite ; valeurs de base de temps, sensibilité et vitesse du balayage en plus gros.
- Texte d'explication du bruit retiré de l'onglet Instrument (l'activité « Son ou bruit ? » le donne déjà dans sa correction) ; seule la description du bruit choisi reste.
- Mode d'emploi des points de mesure (clic gauche / clic droit) déplacé de sous l'écran vers l'activité « Calcul de fréquence » ; il s'efface dès le premier point posé.

### Corrigé

- **Curseur de vitesse du balayage grisé** alors que la case Auto paraît décochée : Firefox restaure les coches au rechargement sans prévenir l'application. Les cases Auto sont désormais recochées d'après l'état à chaque rendu (test e2e).
- **Sons superposés** dans les activités (« Son ou bruit ? », balayages) : un nouveau son est lancé alors que le précédent démarrait encore, et l'ancien ne pouvait plus être arrêté. Le moteur audio coupe désormais toute source en cours avant d'en créer une, et un arrêt demandé pendant le démarrage l'annule. Test e2e qui compte les sources actives.

### Décisions

- Base de temps, sensibilité et vitesse : libellé, calibre (aligné à droite d'un réglage à l'autre) et Auto à droite sur une ligne, **curseur pleine largeur** dessous, comme la fréquence et le niveau.
- **Hauteur du panneau fixe quel que soit le signal** : « Mémoriser le tracé » descend sous la calibration et garde sa place quand il est masqué (bruit) ; la description du bruit tient dans la hauteur du curseur de fréquence (3 lignes au plus, même en police de secours). Description du bruit gris raccourcie. Test e2e sur la hauteur du panneau pour chaque signal.
- Hauteur du panneau : l'écran de l'oscilloscope s'étire à la hauteur du panneau, qui reste fixe. Masquer la vitesse hors Spot raccourcirait l'écran et le ferait sauter au changement d'affichage : écarté. Le défilement de la page vient surtout de l'en-tête et du bandeau du spectre (≈ 300 px au-dessus de l'écran).
- **Auto décoché par défaut, volontairement** : avec une base de temps fixe, monter la fréquence resserre visiblement les périodes à l'écran ; en Auto, la base de temps s'adapterait et masquerait ce lien. Le message « Trop de périodes » ne propose donc pas de cocher Auto.
- Code couleur : **orange = ce qu'on règle**, **bleu = ce qu'on lit ou mesure** (lectures au-dessus de l'écran, points de mesure, valeur du sonomètre).
- Affichage par défaut : **Tracé** (courbe fixe pour mesurer) ; Spot et Les deux servent à expliquer la formation de la courbe.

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
