# Sonoscope

« Enfin un générateur de son qui fera du bruit »

[![Déploiement](https://github.com/Anukhar/sonoscope/actions/workflows/deploy.yml/badge.svg)](https://github.com/Anukhar/sonoscope/actions/workflows/deploy.yml)
[![Version](https://img.shields.io/github/package-json/v/Anukhar/sonoscope?label=version)](CHANGELOG.md)
[![Code : MIT](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![Contenus : CC BY-NC 4.0](https://img.shields.io/badge/contenus-CC%20BY--NC%204.0-lightgrey)](https://creativecommons.org/licenses/by-nc/4.0/deed.fr)

**[▶ Ouvrir l'application](https://anukhar.github.io/sonoscope/)** · aucune installation, aucun compte

![Sonoscope : spectre auditif, oscilloscope affichant une sinusoïde à 440 Hz, générateur et réglages de l'oscilloscope](docs/images/screenshot.png)

> **In English** — Sonoscope is a free, browser-based sound generator and oscilloscope for teaching acoustics (frequency, period, pitch, sound level, hearing health) in French vocational high schools. It runs as a single offline-capable HTML file, sends no data, and includes classroom activities. The interface is in French. [Open the app](https://anukhar.github.io/sonoscope/).

Application web pédagogique pour **voir et entendre** un son : un générateur de signaux couplé à un oscilloscope, des frises de fréquences et de niveaux sonores, et des activités pour la classe.

Conçue pour la **PSE** en **Bac Pro** (1re, module B3) et en **CAP** (module B4), ainsi que pour la **physique-chimie** en **2nde Bac Pro** et en **CAP** (module « Acoustique »).

L'application distribuée tient en un seul fichier `index.html` : aucune installation, aucun compte, aucune donnée envoyée.

---

## Utilisation

- **En ligne** : [anukhar.github.io/sonoscope](https://anukhar.github.io/sonoscope/).
- **Hors ligne** : télécharger le fichier `index.html` construit (`dist/index.html`) et l'ouvrir dans un navigateur récent (Chrome, Edge, Firefox).

Avant de démarrer un son, **baisser le volume de l'ordinateur**.

Le bouton **☰ Menu** (ou la touche `Échap`) ouvre le menu : Reprendre, Paramètres, Mode d'emploi, Crédits et licences, thème, téléchargement, et le rappel des raccourcis clavier. Le **son est coupé** tant que le menu est ouvert et reprend à sa fermeture s'il jouait.

Le numéro de version est affiché à côté de l'accroche, en bas du menu et dans les crédits : il permet de vérifier qu'un fichier téléchargé est à jour.

---

## Fonctionnalités

### Instrument (onglet)

- **Son pur** (sinusoïde), **son complexe** (triangle, carré, dent de scie) et **bruits colorés** (blanc, rose, brun, bleu, violet, gris).
- Fréquence de 10 Hz à 22 kHz : curseur (arrondi au hertz sous 1 kHz, à 10 Hz jusqu'à 10 kHz, à 100 Hz au-delà), valeur tapée au clic ou fréquences de référence (20 Hz, 320 Hz, 440 Hz, 4 kHz, 15 kHz, 20 kHz ; le bouton cliqué reste enfoncé tant que la fréquence ne change pas).
- Intensité affichée en **dB(A)**, estimée ou **calibrée au sonomètre** (bouton Calibration sous le niveau sonore).

### Oscilloscope

- Réglages dans l'onglet Instrument : base de temps et sensibilité verticale en **curseurs à crans** (un cran par calibre), affichage en **interrupteur à trois positions** (Tracé à gauche, Mixte (spot + tracé) au milieu, Spot seul à droite) ; fréquence et niveau modifiables en cliquant sur leur valeur (crayon ✎), vitesse de balayage, Mémoriser Tracé ; type de signal en liste déroulante groupée par famille.
- Mesures affichées au-dessus de l'écran, à position fixe : **période T, fréquence f, domaine (spectre)** (infrason, audible, ultrason, bruit), **hauteur (grave / aigu)** et **niveau sonore (intensité)** avec une mini-jauge.
- Base de temps et sensibilité **réglées à la main par défaut** (1 ms/div, 0,5 V/div), case Auto à côté ; **positions horizontale et verticale** de la courbe en curseurs (double-clic : retour à 0).
- **Points de mesure** (4 au plus) : clic gauche pour placer ou déplacer, clic droit pour renommer, modifier ou supprimer ; appui long sur tablette. Le mode d'emploi s'affiche dans « Calcul de fréquence » tant qu'aucun point n'est posé. Coordonnées en notation française **A(t ; u)**.
- **2 tracés mémorisés** au plus pour comparer des sons (couleur au hasard parmi orange, rose, blanc, lisibles par les daltoniens ; tirets puis points), avec une légende en haut à gauche de l'écran (fréquence, « ? » quand les valeurs sont cachées) ; ✕ efface un tracé ou tous. Pas de mémorisation pour un bruit. L'écran est vidé en entrant dans les Activités.
- **Calibration au sonomètre** (bouton « Calibration », sous le niveau sonore) dans une fenêtre ; une fois calibré, le bouton affiche « Calibré » en orange, la croix ✕ à côté l'efface et la valeur mesurée s'affiche en bleu (« – dB(A) » sans mesure).

### Frises

- **Spectre auditif**, affiché en permanence au-dessus de l'oscilloscope (échelle logarithmique) : infrasons / audibles / ultrasons, bornes 20 Hz et 20 kHz, repère 10 kHz et repère bleu de la fréquence jouée.
- **Échelle des niveaux sonores** de 0 à 130 dB(A), à la même place, dans Bruit et santé : seuils du Code du travail (80, 85 et 87 dB(A)) et durée d'exposition équivalente.
- **Sources sonores**, dans le bandeau du spectre : cases à cocher centrées (Évènements naturels, Objets technologiques, Animaux / Insectes, Audition des animaux), repliées par défaut. Le volet se déplie par-dessus l'oscilloscope, la croix ✕ le replie. Des exemples sous 20 Hz et trois au-dessus de 20 kHz par catégorie. Survoler une barre trace ses bornes en pointillé sur le spectre.
- **Télécharger l'application** (menu ☰) : télécharge l'application (un seul fichier HTML, utilisable hors ligne).

### Activités

| Activité                  | Discipline           | Objectif                                                                                      |
| ------------------------- | -------------------- | --------------------------------------------------------------------------------------------- |
| **Calcul de fréquence**   | MSP (maths-sciences) | Lire la période sur l'écran et calculer f = 1 / T, avec vérification                          |
| **Limites du matériel**   | MSP / PSE            | Balayage 20 Hz – 20 kHz, deux clics : l'oreille ou le matériel limite-t-il l'expérience ?     |
| **Âge de l'oreille**      | PSE                  | Balayage de 8 à 20 kHz pour repérer sa limite d'audition (repère indicatif)                   |
| **Son ou bruit ?**        | PSE, MSP             | Reconnaître à l'oreille un son pur, un son complexe ou un bruit (écran masqué)                |
| **Bruit et santé**        | PSE                  | Appliquer la règle des 3 dB à partir de 8 h à 80 dB(A) (niveau affiché, jamais joué)          |
| **Audiogramme** (Bac Pro) | PSE                  | Lire un audiogramme fictif : audition normale, surdité de transmission, surdité de perception |

Les activités se présentent en **accordéon** : un seul volet ouvert à la fois, qui masque les autres ; la croix × le referme sans réinitialiser l'activité ; au départ, toute la liste est visible. Elles sont regroupées en « Physique du son » et « Santé auditive ». Le tag de chaque activité (PSE, MSP, Bac Pro) est dans son en-tête, son score dans le volet déplié ; au clavier, ↑ ↓ Début Fin passent d'un en-tête à l'autre.

Les valeurs sont cachées à l'ouverture des activités. Un **panneau de commande commun**, en tête de l'onglet, regroupe : **▶ son** (comme le bouton de l'en-tête), **aléatoire** (nouveau son ou nouvelle question), **œil** (révéler la réponse, ou cacher/révéler les valeurs en Calcul de fréquence), **🏁 Terminer la série** (Son ou bruit ?, Âge de l'oreille, Limites du matériel ; le score est conservé) et **↻ Réinitialiser**. Les boutons que l'activité ouverte n'utilise pas sont grisés ; le libellé de chacun est dans son infobulle. Une **fréquence secrète** (champ masqué) permet à l'enseignant de choisir le son de Calcul de fréquence sans que la classe la voie.

### Classe

- **Mode projection** plein écran, mesures en gros caractères ; boutons en haut à droite comme hors projection, frise sur toute la largeur, panneau à côté de l'écran et à la hauteur de son cadre.
- **Thème clair** par défaut, ou sombre (dans le menu).
- **Raccourcis clavier** : `Espace` son, `←` `→` fréquence, `↑` `↓` intensité, `P` projection, `Échap` fermer une fenêtre, puis quitter la projection, puis ouvrir ou fermer le menu.

---

## Repères programmes

### PSE – 1re Bac Pro, module B3 « Le bruit au quotidien »

| Objectif ciblé                                                          | Dans l'application                                        |
| ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Indiquer les caractéristiques physiques du son                          | Générateur, oscilloscope, « Son ou bruit ? »              |
| Identifier les paramètres de dangerosité du son                         | Échelle des niveaux, « Durée d'exposition »               |
| Décrire le mécanisme de perception auditive                             | Frise des fréquences, « Âge de l'oreille » (en partie)    |
| Identifier les conséquences du bruit sur la santé et sur la vie sociale | « Audiogramme » (surdité de transmission / de perception) |
| Mesures collectives, prévention, protection                             | À traiter avec d'autres supports                          |

### PSE – CAP, module B4 « Le bruit au quotidien »

| Objectif ciblé                                                                | Dans l'application                                                 |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Caractériser le bruit par son intensité et sa fréquence                       | Générateur, oscilloscope, « Son ou bruit ? », frise des fréquences |
| Identifier les deux grandeurs à prendre en compte pour préserver son audition | Échelle des niveaux, « Durée d'exposition »                        |
| Identifier les effets du bruit sur l'organisme                                | « Âge de l'oreille »                                               |
| Trajet du son dans l'oreille, prévention, protecteurs individuels             | À traiter avec d'autres supports                                   |

L'audiogramme (activité Bac Pro) dépasse les attendus du CAP : à ne pas proposer en CAP.

### Physique-chimie – 2nde Bac Pro et CAP, « Acoustique : comment caractériser et exploiter un signal sonore ? »

| Capacité                                                                       | Dans l'application                        |
| ------------------------------------------------------------------------------ | ----------------------------------------- |
| Déterminer la période ou la fréquence d'un son pur                             | Points de mesure, « Calcul de fréquence » |
| Caractériser un son par sa fréquence et son niveau d'intensité acoustique      | Générateur, mesures                       |
| Exploiter une échelle de niveau d'intensité acoustique                         | Échelle des niveaux sonores               |
| Classer les sons du plus grave au plus aigu                                    | Fréquences de référence, hauteur affichée |
| Connaître les seuils de dangerosité et de douleur                              | Échelle des niveaux sonores               |
| Mesurer le niveau d'intensité acoustique                                       | Non : nécessite un vrai sonomètre         |
| Atténuation phonique, capteurs piézoélectriques, transmission par canal sonore | Non : manipulations avec du matériel      |

Vocabulaire : l'application affiche des **dB(A)** (vocabulaire de la PSE) ; la physique-chimie parle de **niveau d'intensité acoustique** en **dB**.

---

## Limites

- **Ce n'est ni un sonomètre ni un audiogramme.** Les valeurs sont pédagogiques.
- Sans calibration, les dB(A) sont **estimés** (signe ≈). La calibration dépend du volume de l'ordinateur et des haut-parleurs.
- Les haut-parleurs d'ordinateur restituent mal les sons très graves et très aigus : un son inaudible peut venir du matériel, pas de l'oreille.
- Un ordinateur n'émet pas au-delà d'environ 22 kHz.
- Les niveaux dangereux ne sont **jamais joués** : l'activité « Bruit et santé » les affiche seulement. Une alerte s'affiche au-delà de 85 dB(A) pendant qu'un son joue.
- Les réglages (thème, frises, calibration) sont mémorisés dans le navigateur de l'ordinateur utilisé, sans aucune collecte de données.

---

## Sources

- Seuils d'exposition au bruit : Code du travail, articles R4431-2 et suivants ; INRS, dossier « Bruit » (règle des 3 dB, 80 / 85 / 87 dB(A)).
- Âge de l'oreille : Wang M. et al. (2021), _Extended high-frequency audiometry in healthy adults with different age groups_, Journal of Otolaryngology – Head & Neck Surgery.
- Plages d'audition des animaux : données compilées par l'université d'État de Louisiane (LSU) et IFAW.
- Pondération A : norme IEC 61672.

---

## Développement

Le code source est dans `src/` ; l'application distribuée reste **un seul fichier** `index.html`, produit par le build.

```
index.html          page (structure)
src/main.js         assemblage des modules
src/styles/         CSS par thème, 11 fichiers (l'ordre d'import dans index.css compte)
src/state.js        état partagé et étalonnage
src/storage.js      réglages mémorisés dans le navigateur
src/audio.js        moteur audio (Web Audio)
src/generator.js    générateur, étalonnage, réglages de l'oscilloscope
src/readouts.js     mesures au-dessus de l'écran, alerte de volume
src/scope.js        écran de l'oscilloscope (dessin)
src/points-ui.js    points de mesure (clic, glisser, éditeur)
src/friezes.js      spectre, frises, échelle des niveaux
src/noise-tables.js bruits précalculés pour l'affichage
src/activities/     une activité par fichier (+ sous-onglets, boutons communs)
src/ui/             menu, thème, aide, raccourcis, onglets, projection
src/lib/            logique pure testée (format, scales, acoustics, signal, waves, points,
                    friezes, readouts, shortcuts, measure, exercises, audiogram, random)
tests/              tests unitaires (Vitest) ; tests/e2e/ : bout en bout (Playwright)
```

| Commande        | Rôle                                                  |
| --------------- | ----------------------------------------------------- |
| `npm install`   | installe les outils                                   |
| `npm run dev`   | serveur de développement                              |
| `npm run build` | produit `dist/index.html` (fichier unique)            |
| `npm run check` | format + lint + tests + build + tests de bout en bout |

Les tests de bout en bout demandent les navigateurs Playwright (`npx playwright install chromium firefox`).

**Publication** : chaque push sur `main` lance `.github/workflows/deploy.yml`, qui exécute `npm run check` puis publie `dist/` sur GitHub Pages. Si le check échoue, rien n'est publié. Réglage à faire une fois dans le dépôt : Settings → Pages → Source : « GitHub Actions ».

**Release** : mettre la version dans `package.json` et le CHANGELOG, commiter, puis `git tag vX.Y.Z && git push origin vX.Y.Z`. Le workflow `release.yml` crée la release GitHub avec les notes du CHANGELOG et le fichier `sonoscope-X.Y.Z.html`.

**Mises à jour** : Dependabot propose chaque mois les mises à jour des outils et des actions, en pull request vérifiée par le check.

---

## Conception

Outil conçu par **Vivien CAPO** ([vivien-capo.fr](https://vivien-capo.fr)), professeur de lycée professionnel (PSE, biotechnologies), avec l'aide de **Claude** (Anthropic) pour l'écriture du code.

Les choix pédagogiques, la vérification des contenus et les tests en classe relèvent de l'enseignant.

Technologies : HTML, CSS et JavaScript, Web Audio API, sans bibliothèque externe à l'exécution (Vite, Vitest et Playwright servent seulement au développement).

L'historique des versions est dans [`CHANGELOG.md`](CHANGELOG.md).

---

## Licences

- **Code** (`index.html`, `src/`, `tests/`) : [licence MIT](LICENSE). Libre d'utilisation, de modification et de redistribution, en conservant le nom de l'auteur.
- **Contenus pédagogiques** (textes, activités, corrections, mode d'emploi, documentation) : [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.fr). Réutilisation et adaptation libres en citant l'auteur, sans usage commercial.
- **Polices** Barlow et Barlow Semi Condensed (© The Barlow Project Authors) : [SIL Open Font License 1.1](src/fonts/OFL.txt). Embarquées dans l'application, réduites au latin : aucune requête vers Google Fonts ni ailleurs.

© 2026 Vivien CAPO. Détails dans le fichier [`LICENSE`](LICENSE).
