# Changelog

Toutes les évolutions notables du projet sont listées ici, de la plus récente à la plus ancienne.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; les numéros de version suivent le principe du [versionnage sémantique](https://semver.org/lang/fr/).

---

## [0.18.0] – 2026-11-29

### Modifications

- **Panneau de commande commun** en tête de l'onglet Activités (`src/activities/panel.js`) : ▶ son, nouveau tirage, œil, 🏁 terminer la série, ↻ réinitialiser, en icônes avec infobulle. Il remplace les icônes répétées dans chaque volet ; chaque activité déclare les actions qu'elle accepte, les autres sont grisées (le panneau garde sa taille). Le score reste dans chaque activité. Décision : « Arrêter » de l'activité devient « Terminer la série » (🏁) pour ne pas le confondre avec l'arrêt du son. Maquette : `docs/previews/computer/shared-control-panel.html`.
- **Onglet Activités** : les niveaux sonores de référence sont masqués comme les fréquences ; ils gardent leur place, l'écran ne bouge pas.

### Ajouts

- **Position horizontale et verticale** de la courbe (deux curseurs de −5 à 5 div et de −4 à 4 div, pas de 0,1 ; double-clic = retour à 0), comme les boutons « Position » d'un oscilloscope. Les points de mesure suivent la courbe (clic et glisser compris) ; un repère ▶ marque le 0 V sur le bord gauche quand la courbe est décalée.

### Modifications

- **Mode élève supprimé** : le bouton œil « T, f » (au bout de la ligne des mesures) est retiré, avec l'état `hideTF`, son style, son aide et son test e2e. T et f sont toujours affichées dans l'onglet Instrument ; le masquage des Activités (`st.exam`) est inchangé. Idée reportée dans `TODO.md`.
- **Affichage** : les trois boutons radio Tracé / Spot / Spot / Tracé deviennent un interrupteur à 3 positions centré (piste orange, curseur blanc qui glisse), mode écrit dedans (Tracé, Mixte, Spot) ; cases Auto sur la ligne de leur curseur. Libellé « Base de temps » sans « (horizontal) ».
- **Hauteur du panneau Instrument répartie** : l'espace en trop à grande hauteur est réparti en trois (au-dessus du Générateur, entre les deux blocs, sous l'Oscilloscope), sans espacer les réglages dans les blocs.
- **Panneau Instrument resserré** (espacements, hauteur des curseurs) ; les deux positions (X, Y avec flèches en SVG) sont sur une seule ligne. À 1366 × 768 le panneau défile encore (le cadre de l'écran ne fait que 517 px) ; il tient sans défilement à partir de 1920 × 1080 (test e2e existant).
- **Sensibilité en V/div** au lieu de « u.a./div » (axe `u (V)`, mesures, aide) : 1 u.a. = 1 V, le signal à 100 % fait 3 V. L'unité arbitraire reste à prévoir pour la future voie micro non étalonnée.
- **Bouton « ▶ Démarrer le son »** déplacé du panneau droit vers l'en-tête, à gauche de « ⛶ Projection » : la LED et l'état restent visibles sur tous les onglets, le panneau gagne une ligne.

### Corrections

- **Firefox sans sortie audio** (casque débranché, poste sans carte son) : `ctx.resume()` ne se terminait jamais et le bouton restait sur « Son arrêté ». Le démarrage est abandonné après 2 s (`src/audio.js`) et le bouton affiche « ⚠ Son indisponible ». Le message reste affiché tant que l'utilisateur ne retente pas de démarrer (`update()` le réécrivait au moindre réglage). Test e2e avec un `resume()` qui ne répond jamais.

---

## [0.17.0] – 2026-11-28

### Ajouts

- **Publication sur GitHub Pages** (`.github/workflows/deploy.yml`) : à chaque push sur `main`, `npm run check` complet (Chromium et Firefox) puis publication de `dist/` ; rien n'est publié si le check échoue. Adresse : https://anukhar.github.io/sonoscope/.
- **Crédits et licences** : liens vers le site en ligne et le code source (github.com/Anukhar/sonoscope).
- **Menu** : entrée « Code source (GitHub) ↗ » entre Crédits et Télécharger (nouvel onglet). Pas d'icône dans l'en-tête, gardé à ☰ Menu et Projection.
- **Numéro de version affiché** à côté de l'accroche (« v0.17.0 », discret), en bas du menu et dans Crédits et licences. Il est lu dans `package.json` au build (`src/ui/version.js`) : rien à recopier à la main, et un fichier téléchargé indique de quelle version il vient.
- **Vitrine du dépôt** : README ouvert par des badges (déploiement, version, licences), un lien « ▶ Ouvrir l'application », une capture d'écran (`docs/images/screenshot.png`) et un résumé en anglais. `package.json` complété (`homepage`, `repository`, `bugs`, `author`, `keywords`).
- **Releases GitHub** (`.github/workflows/release.yml`) : pousser un tag `vX.Y.Z` crée la release, avec les notes de la section du CHANGELOG et le fichier autonome `sonoscope-X.Y.Z.html`. Refusée si le tag ne correspond pas à `package.json` ou si la section manque ; `npm audit` (dépendances livrées, niveau élevé) avant le build.
- **Image d'aperçu du lien** (`docs/images/social-preview.png`, 1280 × 640, 320 ko) : logo, accroche, public et adresse du site à gauche, capture de l'application à droite. Source HTML à côté (`social-preview.html`), rendue avec `npx playwright screenshot` (commande en tête du fichier). À déposer dans Settings → Social preview.
- **Dependabot** (`.github/dependabot.yml`) : mises à jour npm et actions GitHub proposées une fois par mois, regroupées. Le workflow de déploiement vérifie aussi les pull requests (check complet), sans les publier.
- **Polices Barlow embarquées** (`src/fonts/`, `src/styles/fonts.css`) : plus aucun appel à Google Fonts, donc aucune adresse IP d'élève transmise à un tiers (RGPD) et le même affichage hors ligne. 5 fichiers (Barlow 400, 500, 600 ; Semi Condensed 600, 700) réduits au latin et sans hinting avec `pyftsubset` : 113 ko au lieu de 300 ko, intégrés en `data:` au build (`dist/index.html` : 169 → 320 ko, 50 → 165 ko compressé). Licence SIL OFL 1.1 jointe (`src/fonts/OFL.txt`), citée dans Crédits, README et LICENSE. CSP resserrée : `font-src 'self' data:`, plus de domaine Google. Tests : aucune requête hors du site, les 5 polices se chargent.

### Modifié

- **En-tête** : « Conçu par Vivien CAPO » sans le lien vers vivien-capo.fr, qui reste dans Crédits et licences.
- **Tests e2e en local limités à 2 navigateurs à la fois** (`playwright.config.js`) : 4 en parallèle (défaut sur 8 cœurs) saturaient 7 Go de RAM et figeaient l'ordinateur. La CI garde le réglage par défaut.

### Décisions

- **CHANGELOG allégé** : détail des versions 0.1.0 à 0.15.0 archivé dans `docs/delivered/changelog-0.1.0-to-0.15.0.md`, résumé d'une ligne par version gardé ici.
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

## Versions 0.1.0 à 0.15.0 (2026-11-24 → 2026-11-26), en résumé

Détail complet : [`docs/delivered/changelog-0.1.0-to-0.15.0.md`](docs/delivered/changelog-0.1.0-to-0.15.0.md).

- **0.15.0** – 2026-11-26 : valeurs modifiables au clavier, fréquences de référence revues, tracés mémorisés, calibration au sonomètre, sons superposés supprimés, hauteur du panneau fixe.
- **0.14.0** – 2026-11-25 : résultat de « Limites du matériel » à la place de l'écran, valeurs cachées seulement dans Activités, téléchargement refusé pour une version de développement.
- **0.13.0** – 2026-11-25 : passage à Vite, sources découpées en modules, logique pure testée, CSS en 11 fichiers, spot de l'oscilloscope, activités en accordéon, erreurs explicites.
- **0.12.0** – 2026-11-24 : niveau sonore en dB(A) et alerte au-delà de 85 dB(A), tablette, fréquence secrète, bandeau du spectre auditif, échelle des niveaux, activités Audiogramme, Âge de l'oreille, Son ou bruit ?, Calcul de fréquence.
- **0.11.1** – 2026-11-24 : nouveau nom Sonoscope, logo, en-tête compact, mesures à position fixe.
- **0.11.0** – 2026-11-24 : choix du niveau Bac Pro / CAP.
- **0.10.0** – 2026-11-24 : auteur et licences, mode d'emploi complet.
- **0.9.0** – 2026-11-24 : activités Audiogramme, Son ou bruit ?, Durée d'exposition.
- **0.8.0** – 2026-11-24 : thème clair, code couleur, panneau compact.
- **0.7.0** – 2026-11-24 : points de mesure.
- **0.6.0** – 2026-11-24 : bruits colorés, raccourcis clavier.
- **0.5.0** – 2026-11-24 : échelle des niveaux sonores, bruit blanc et bruit rose.
- **0.4.0** – 2026-11-24 : mode projection.
- **0.3.0** – 2026-11-24 : frise des fréquences.
- **0.2.0** – 2026-11-24 : fréquences de référence.
- **0.1.0** – 2026-11-24 : première version, générateur (4 formes d'onde) et oscilloscope gradué, curseurs de mesure, mode exercice, son mystère.
