# Rendre l'oscilloscope plus réaliste

Idée notée le 2026-11-26, à développer plus tard. Aujourd'hui, la courbe affichée est **calculée** à partir des réglages du générateur : elle est toujours stable et sans bruit. Un vrai oscilloscope de lycée affiche un signal **mesuré**.

## Pistes, par ordre d'intérêt

1. **Entrée micro** (`getUserMedia` + `AnalyserNode`) : afficher le son réellement capté (voix, diapason, instrument, bruit de la classe). L'élève mesure un signal réel. Le navigateur demande l'autorisation du micro ; aucune nouvelle dépendance.
2. **Déclenchement (trigger)** : réglage du niveau et du front (montant / descendant) pour stabiliser un signal réel, comme sur l'appareil. Indispensable avec le point 1.
3. **Deux voies** : voie 1 = signal émis, voie 2 = signal capté au micro. Montre le retard de propagation (environ 340 m/s) et l'atténuation avec la distance.
4. **Sonomètre intégré** : niveau mesuré au micro, en dB(A), après calibration (la fenêtre de calibration existe déjà).
5. ~~Boutons de position verticale et horizontale~~ (faits le 2026-11-29) ; léger bruit de fond sur la trace.
6. **Spectre (FFT)** du son capté : harmoniques d'un son complexe ou d'un instrument.

## Points à trancher avant de coder

- Les points 1 et 2 vont ensemble : commencer par eux.
- Unités : le générateur est en volts (V/div, depuis le 2026-11-29). Pour la voie micro, garder « u.a. » (un micro non étalonné ne donne pas de tension en volts) et l'expliquer aux élèves.
- Effet Larsen si le générateur joue pendant que le micro capte : prévoir un avertissement (casque, ou volume bas).
- Le micro ne fonctionne qu'en HTTPS ou en local : vérifier avec la publication sur GitHub Pages et le fichier autonome téléchargé (`file://`).
