// Données et textes des frises : spectre auditif, sources de sons, animaux, échelle des niveaux.
import { fmtDur } from './format.js';
import { exposureHours } from './acoustics.js';
import { XHI, XLO } from './scales.js';

// [nom, fréquence basse, fréquence haute] en Hz.
export const SOURCES = [
	['Tempête en mer', 0.1, 10],
	['Éruption volcanique', 0.5, 20],
	['Tonnerre', 0.5, 20],
	['Sifflet pour chien', 25000, 40000],
	['Capteur de recul', 40000, 48000],
	['Écholocation chauve-souris', 20000, 200000]
];
export const RANGES = [
	['Éléphant', 16, 12000],
	['Chat', 45, 64000],
	['Chien', 67, 45000],
	['Souris', 2300, 92000],
	['Chauve-souris', 2000, 110000],
	['Dauphin', 20, 150000]
];
export const MARKS = [
	['← Baleine : 7 Hz', 7, 'start'],
	['Papillon de nuit : 300 kHz →', 300000, 'end']
];

// [bas, haut, texte, couleur] : les trois domaines de fréquence.
export const DOMAINS = [
	[XLO, 20, 'Infrasons', '#4a5558'],
	[20, 20000, 'Audibles (humain)', '#2f8f6f'],
	[20000, XHI, 'Ultrasons', '#4a5558']
];

// Zones de l'échelle des niveaux (dB(A)) : seuils du Code du travail (80, 85, 87).
export const DB_ZONES = [
	[0, 80, 'Sous le seuil de nocivité (8 h par jour)', '#2f8f6f'],
	[80, 85, '', '#c9a227'],
	[85, 87, '', '#e07b2a'],
	[87, 120, 'Dangereux', '#c8423c'],
	[120, 130, 'Douleur', '#8e1f1f']
];

// Dégradé CSS à bandes franches pour des zones [bas, haut, , couleur], `pos` donnant la position en %.
export function bandsGradient(zones, pos) {
	return (
		'linear-gradient(90deg,' +
		zones.map(([a, b, , c]) => `${c} ${pos(a)}%,${c} ${pos(b)}%`).join(',') +
		')'
	);
}

// Barres de la frise éclairées par la fréquence f (aucune pour un bruit ou si les valeurs sont cachées).
export function litBars(bars, f, { noise, hidden }) {
	return bars.map(([, a, b]) => !noise && !hidden && f >= a && f <= b);
}

// Phrase de « Bruit et santé » : durée équivalente à 8 h à 80 dB(A) (règle des 3 dB).
export function exposureMessage(L) {
	if (L === null) return 'Silence';
	if (L === undefined) return 'Ultrason : pas de valeur en dB(A)';
	if (!Number.isFinite(L)) throw new TypeError(`exposureMessage : niveau invalide (reçu ${L})`);
	if (L < 80) return 'Sous 80 dB(A) : sous le seuil de nocivité sur 8 h';
	return 'Même dose que 8 h à 80 dB(A) en ' + fmtDur(exposureHours(L));
}
