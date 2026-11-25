// Données et textes des frises : spectre auditif, sources de sons, animaux, échelle des niveaux.
import { fmtDur } from './format.js';
import { exposureHours } from './acoustics.js';
import { XHI, XLO } from './scales.js';

// Sources sonores : trois catégories, des exemples à chaque borne du spectre humain
// (infrasons sous 20 Hz, ultrasons au-dessus de 20 kHz). [nom, fréquence basse, fréquence haute] en Hz,
// ordres de grandeur pédagogiques.
export const SOURCE_GROUPS = [
	{
		id: 'nat',
		title: 'Évènements naturels',
		infra: [
			['Tempête en mer', 0.1, 10],
			['Éruption volcanique et tonnerre', 0.5, 20]
		],
		ultra: [
			['Cascade', 20000, 100000],
			['Craquement de la glace', 20000, 100000],
			['Vent dans les feuillages', 20000, 40000]
		]
	},
	{
		id: 'tec',
		title: 'Objets technologiques',
		infra: [
			['Éolienne', 0.5, 20],
			['Explosion', 1, 20],
			['Vitre de voiture ouverte', 5, 20]
		],
		ultra: [
			['Sifflet pour chien', 25000, 40000],
			['Capteur de recul', 40000, 48000],
			['Nettoyeur à ultrasons', 20000, 45000]
		]
	},
	{
		id: 'fau',
		title: 'Animaux / Insectes',
		infra: [
			['Baleine bleue', 10, 40],
			['Rorqual commun', 15, 30],
			['Éléphant', 14, 35]
		],
		ultra: [
			['Chauve-souris (écholocation)', 20000, 200000],
			['Sauterelle', 20000, 50000],
			['Souris (cris)', 30000, 90000]
		]
	}
];
// Ordre d'affichage : une rangée par exemple, l'infrason puis l'ultrason.
// Rangées d'une catégorie : [infrason, ultrason], l'un des deux pouvant manquer.
export function groupRows({ infra, ultra }) {
	const n = Math.max(infra.length, ultra.length);
	return Array.from({ length: n }, (_, i) => [infra[i], ultra[i]].filter(Boolean));
}
// Ordre d'affichage : une rangée par exemple, l'infrason puis l'ultrason.
export const SOURCES = SOURCE_GROUPS.flatMap((g) => groupRows(g).flat());
export const RANGES = [
	['Éléphant', 16, 12000],
	['Chat', 45, 64000],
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
