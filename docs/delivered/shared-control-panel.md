# Panneau de commande commun aux activités

## Inventaire des boutons (état au 2026-11-29)

Chaque activité a une rangée d'icônes `.actctl` dans son en-tête de volet (`.ic`, `data-c`) et un bouton de fermeture `.accx`.

| Action                             | Calcul de fréquence    | Son ou bruit ? | Limites  | Âge de l'oreille | Bruit et santé | Audiogramme |
| ---------------------------------- | ---------------------- | -------------- | -------- | ---------------- | -------------- | ----------- |
| Fermer le volet (`.accx`)          | oui                    | oui            | oui      | oui              | oui            | oui         |
| Réinitialiser ↻ (`data-c="reset"`) | oui                    | oui            | oui      | oui              | oui            | oui         |
| Arrêter ■ (score conservé)         | non                    | oui            | oui      | oui              | non            | non         |
| Nouveau tirage (dé)                | « Son mystère »        | `sobNew`       | non      | non              | `expNew`       | `audNew`    |
| Révéler la réponse (œil)           | « Cacher les valeurs » | `sobEye`       | non      | non              | `expEye`       | `audEye`    |
| Score « 0 / 0 »                    | non                    | `sobScore`     | non      | non              | `expScore`     | `audScore`  |
| Message de retour `.fb`            | `mFb`                  | `sobFb`        | `limRes` | `swRes`          | `expFb`        | `audFb`     |

Boutons propres à une activité (à garder sur place) : Ajouter / Effacer les points, Vérifier, Afficher la correction (fréquence) ; réponses Son pur / complexe / bruit ; matériel PC / Casque / Enceinte, sens ↗ / ↘ et « Clique au bon moment » (limites, âge) ; choix du niveau (bruit et santé) ; réponses d'audition (audiogramme).

## Redondances

1. **Réinitialiser** : 6 / 6, même icône, même libellé, même `title`.
2. **Fermer** : 6 / 6, même croix.
3. **Arrêter** : 3 / 6 (sob, lim, age), mêmes `title` et `aria-label`.
4. **Nouveau tirage + Révéler** : 4 / 6 (freq, sob, exp, aud), seuls les libellés changent (« Nouveau signal mystère », « Nouveau niveau sonore », « Nouvel audiogramme »).
5. **Score** : 3 activités à tirage (sob, exp, aud), même format.

## Piste

Un seul panneau, fixe, hors des volets, avec : Son · Nouveau · Révéler · Arrêter · Réinitialiser (le score reste dans chaque activité). Les boutons s'activent ou se grisent selon les capacités de l'activité courante (par exemple `{ new, reveal, stop, reset, score }` déclarées par chaque activité). La croix de fermeture reste dans chaque en-tête (elle sert à la liste).

Points à trancher : emplacement (bandeau sous l'écran ou en tête de l'onglet Activités), libellé unique ou dynamique selon l'activité, boutons grisés ou absents quand non applicables.
