// Textes des mesures affichées au-dessus de l'écran et des notes du générateur.
import { isNoise } from './acoustics.js';
import { fmtDB, fmtF, fmtT } from './format.js';
import { HEARING_HIGH, HEARING_LOW } from './hearing.js';
import { NDESC, VLAB } from './waves.js';

// Au-delà de ce niveau en dB(A), une alerte invite à vérifier le volume de la salle.
export const LOUD_LEVEL = 85;
export const isLoud = (playing, L) => playing && typeof L === 'number' && L > LOUD_LEVEL;

export const domainOf = (f) =>
	f < HEARING_LOW ? 'Infrason' : f > HEARING_HIGH ? 'Ultrason' : 'Audible';

// Hauteur : grave, médium ou aigu (seulement dans le domaine audible).
export function pitchOf(f) {
	if (domainOf(f) !== 'Audible') return 'Inaudible';
	return f < 200 ? 'Grave' : f <= 2000 ? 'Médium' : 'Aigu';
}

// Les quatre mesures du haut : période, fréquence, domaine, hauteur. Un bruit n'a ni période ni fréquence.
export function readoutTexts(f, wave) {
	if (!(f > 0)) throw new RangeError(`readoutTexts : fréquence positive attendue (reçu ${f})`);
	if (isNoise(wave)) {
		return { T: '—', F: '—', D: 'Bruit ' + VLAB[wave].toLowerCase(), H: 'Aucune' };
	}
	return { T: fmtT(1000 / f), F: fmtF(f), D: domainOf(f), H: pitchOf(f) };
}

// Niveau affiché : « ≈ » tant que le son n'est pas calibré au sonomètre.
export function levelText(L, calibrated) {
	return (typeof L === 'number' && !calibrated ? '≈ ' : '') + fmtDB(L);
}

export function calibrationNote(calibrated, noise) {
	return calibrated
		? 'Niveau calculé à partir de ta mesure au sonomètre (estimation).'
		: "Valeurs indicatives tant que tu n'as pas calibré ce " +
				(noise ? 'bruit' : 'son') +
				' avec un sonomètre.';
}

// « Bruit rose : même énergie dans chaque octave… » : description d'un bruit coloré.
export function noiseDescription(wave) {
	if (!isNoise(wave)) throw new RangeError(`noiseDescription : bruit attendu (reçu « ${wave} »)`);
	const d = NDESC[wave];
	return 'Bruit ' + VLAB[wave].toLowerCase() + ' : ' + d[0].toLowerCase() + d.slice(1);
}
