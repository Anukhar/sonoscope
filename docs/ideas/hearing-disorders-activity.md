# Activité « Troubles de l'audition »

Faire **écouter** (et pas seulement lire) les principaux troubles auditifs. Activité du groupe « Santé auditive », tag PSE, ouverte au CAP et au Bac Pro : l'enseignant choisit les parties utilisées. Complète l'activité « Audiogramme » (lecture) par l'écoute.

## Règles de sécurité

- Rien n'est joué au-delà du niveau du son de départ (50 à 60 dB(A)) : les filtres ne font qu'**atténuer**.
- Acouphène simulé : 30 dB(A) au plus, 5 s au plus, lancé au bouton, précédé d'un avertissement court (« Si tu as des acouphènes, tu peux ne pas écouter cette partie »).
- Hyperacousie : affichée seulement, jamais jouée.

## Sons de départ

- **Voix enregistrée** (fichier libre de droits, quelques phrases) : indispensable pour la perception et la parole dans le bruit (perte des consonnes).
- Son complexe et bruit du générateur existant.

## Parties (sous-onglets de l'activité)

### 1. Écouter une oreille atteinte

Même son, filtré selon le profil ; l'audiogramme fictif correspondant s'affiche.

| Profil             | Filtre (Web Audio)                                                           | Cause évoquée                           |
| ------------------ | ---------------------------------------------------------------------------- | --------------------------------------- |
| Normale            | aucun                                                                        | —                                       |
| Transmission       | −25 dB sur toutes les fréquences                                             | otite, bouchon de cérumen, tympan percé |
| Perception         | −30 dB au-dessus de 2 kHz (pente progressive dès 1 kHz)                      | bruit, âge, médicaments                 |
| Presbyacousie      | aigus atténués selon l'âge choisi (−10 dB à 4 kHz à 50 ans, −30 dB à 70 ans) | âge, lien avec « Âge de l'oreille »     |
| Bouchon de cérumen | comme la transmission, −15 dB                                                | réversible après soin                   |

Mode quiz : un son filtré au hasard, l'élève reconnaît le profil (même mécanique que « Son ou bruit ? »).

### 2. Les effets du bruit

- **Fatigue auditive** : perte d'environ 20 dB vers 4 kHz qui s'efface en 45 s (« le lendemain »), compteur visible ; message : signal d'alerte réversible.
- **Encoche à 4 kHz** (trauma sonore) : coupe-bande 3 à 6 kHz −30 dB ; l'audiogramme montre l'encoche.
- **Acouphènes** (voir règles de sécurité) :
  - quatre sons au choix : sifflement aigu (son pur 6 kHz), chuintement (bande de bruit 4 à 8 kHz), bourdonnement grave (250 Hz), battement (son modulé à environ 1 Hz, comme le pouls) ;
  - masquage : un bruit de fond faible (bruit rose) ajouté rend l'acouphène moins gênant, principe de la thérapie sonore ;
  - messages : son perçu sans source extérieure ; temporaire après un concert, il signale une fatigue auditive ; s'il dure plus de 24 à 48 h, consulter.

### 3. Comprendre la parole

- **Parole dans le bruit** : voix + brouhaha (rapport signal/bruit réglable : +10, +5, 0 dB), avec ou sans perte de perception.
- **Recrutement** : trois sons à niveaux croissants ; les faibles disparaissent, les moyens et forts sont joués sans changement (aucune amplification) ; message : la plage d'écoute confortable est réduite, « parler plus fort » ne suffit pas.
- **Perte d'une seule oreille** : une voie stéréo atténuée de 40 dB ; son déplacé de gauche à droite, l'élève dit d'où il vient. Casque recommandé (message affiché).

### 4. Se protéger

- **Protecteurs** : même son atténué selon le protecteur (bouchons mousse −25 dB, bouchons moulés −15 dB linéaire, casque −30 dB) ; les bouchons mousse coupent davantage les aigus.
- **Hyperacousie** (affichée, jamais jouée) :
  - sur l'échelle des niveaux, le seuil d'inconfort passe d'environ 90 à environ 60 dB(A) : zone « pénible » colorée ;
  - quiz : classer des situations (conversation 60, salle de classe 65, cantine 85, rue 70, aspirateur 75) en « supportable » ou « pénible » pour une oreille normale, puis pour une oreille hyperacousique ;
  - sur l'audiogramme : ajout du seuil d'inconfort (marques « U »), la plage entre seuil d'audition et seuil d'inconfort se resserre ;
  - message : porter des bouchons en permanence aggrave l'hyperacousie ; les réserver aux milieux bruyants et consulter.

## Mise en œuvre

1. Chaîne de filtres dans `src/audio.js` (BiquadFilter, gain, StereoPanner), profils en données pures dans `src/lib/hearing-loss.js` (testés).
2. Activité `src/activities/hearing-loss.js` avec sous-onglets ; mutualiser le quiz avec `sound-or-noise.js`.
3. Audiogrammes des nouveaux profils (presbyacousie, encoche, bouchon) dans `APROF`.
4. Tests unitaires (profils, gains jamais positifs, durée et niveau de l'acouphène bornés) et e2e (ouverture, quiz, avertissement).
5. README (tableau des activités, objectifs PSE), CHANGELOG, TODO.

## Questions ouvertes

- Voix et brouhaha : choisir des enregistrements libres de droits (décidé le 2026-11-27 : pas d'enregistrement maison) ; licence compatible avec une réutilisation non commerciale (CC0 ou CC BY de préférence), crédit dans le README et les crédits de l'application, fichiers courts (≤ 10 s, mono, compressés) dans `public/sounds/`.
- Option (bruits des commandes) : aujourd'hui synthétisés dans `src/ui/clicks.js`. Si la recherche des bandes libres de droits trouve des enregistrements nettement plus réalistes (commutateurs, boutons d'appareil), les ranger dans `public/sounds/ui/` (`push.ogg`, `detent.ogg`, `radio.ogg`), décodés au démarrage, erreur explicite si un fichier manque ; seul `clicks.js` change (réglages ⚙ et coupure pendant une écoute conservés). Sinon, garder la synthèse (aucun poids, aucun délai). Arborescence prévue : `public/sounds/voices/`, `public/sounds/noise/`, `public/sounds/ui/`.
- Accordéon : l'activité unique à 4 sous-onglets garde la liste sous 10 volets.
