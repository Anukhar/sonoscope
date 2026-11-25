// Données et corrections des activités.
import { fmtF } from './format.js';

// Wang et al. 2021 : limite haute typique de chaque tranche d'âge (tendance de groupe).
export const AGES = [
	[16000, '21-30 ans'],
	[14000, '31-40 ans'],
	[12500, '41-50 ans'],
	[11500, '51-60 ans']
];
// Tranche d'âge pour une limite d'audition m (Hz), ou null au-delà de 60 ans.
export const ageGroup = (m) => AGES.find(([thr]) => m >= thr)?.[1] ?? null;

// Texte (HTML) sur la limite d'audition moyenne m (Hz) : tranche d'âge et mise en garde.
export function ageMeaning(m) {
	const g = ageGroup(m);
	return (
		(g
			? `Âge de l'oreille ≈ <b>${g}</b>${g === AGES[0][1] ? ' (ou plus jeune)' : ''}`
			: `Âge de l'oreille ≈ <b>plus de 60 ans</b>`) +
		` : c'est la limite typique de ce groupe d'âge dans une étude de 2021. Tendance moyenne, pas une mesure de ton âge : si tout le monde obtient le même résultat, c'est le haut-parleur qui coupe.`
	);
}

// Résultat des balayages (HTML) : res = { up, down } en Hz (null si non fait), msg facultatif en tête.
export function sweepSummary(res, msg = '') {
	const done = ['up', 'down'].filter((k) => res[k]);
	let html = done
		.map((k) => `${k === 'up' ? 'Croissant' : 'Décroissant'} : <b>${fmtF(res[k])}</b>`)
		.join(' · ');
	if (done.length) {
		const m = done.reduce((t, k) => t + res[k], 0) / done.length;
		html += `<br>Limite ${done.length === 2 ? 'moyenne ' : ''}≈ <b>${fmtF(m)}</b>.<br>${ageMeaning(m)}`;
	}
	return (msg ? msg + '<br>' : '') + (html || 'Fais les deux : la moyenne est plus fiable.');
}

// Calcul de fréquence : écart relatif entre la réponse de l'élève et la fréquence réglée.
// Retourne { err, verdict } avec verdict 'ok' (≤ 5 %), 'near' (≤ 15 %) ou 'far'.
export function judgeFrequency(answer, f) {
	if (!(answer > 0)) throw new Error('judgeFrequency : la réponse doit être un nombre positif');
	if (!(f > 0)) throw new Error('judgeFrequency : la fréquence réglée doit être positive');
	const err = Math.abs(answer - f) / f;
	return { err, verdict: err <= 0.05 ? 'ok' : err <= 0.15 ? 'near' : 'far' };
}

// Audiogramme : seuils en dB HL (conduction aérienne 125 Hz – 8 kHz, osseuse 250 Hz – 4 kHz).
// « ans » est la réponse attendue : la surdité due au bruit est une surdité de perception.
export const AF = [125, 250, 500, 1000, 2000, 4000, 8000];
export const APROF = {
	normal: {
		ans: 'normal',
		ac: [10, 10, 5, 5, 10, 10, 15],
		bc: [null, 5, 5, 5, 10, 10, null],
		why: 'seuils entre 0 et 20 dB, courbes superposées.'
	},
	trans: {
		ans: 'trans',
		ac: [50, 45, 45, 40, 35, 30, 35],
		bc: [null, 5, 10, 10, 10, 15, null],
		why: "conduction osseuse normale, conduction aérienne avec des seuils élevés : les courbes sont écartées. L'oreille externe ou moyenne transmet mal le son (bouchon, otite…)."
	},
	percep: {
		ans: 'percep',
		ac: [25, 30, 40, 50, 60, 70, 80],
		bc: [null, 25, 35, 45, 55, 65, null],
		why: "seuils élevés sur les deux conductions, courbes superposées : l'oreille interne ou le nerf auditif est atteint, le plus souvent définitivement."
	},
	bruit: {
		ans: 'percep',
		ac: [10, 10, 15, 15, 30, 60, 30],
		bc: [null, 10, 15, 15, 30, 55, null],
		why: "courbes superposées avec une encoche à 4 kHz, forme typique de la surdité due au bruit. Elle est définitive, d'où la prévention."
	}
};
export const ANAME = {
	normal: 'une audition normale',
	trans: 'une surdité de transmission',
	percep: 'une surdité de perception',
	bruit: 'une surdité de perception due au bruit'
};

// Durée d'exposition : 8 h à 80 dB(A), chaque +3 dB divise la durée par 2.
export const EXP = [
	[83, '4 h'],
	[86, '2 h'],
	[89, '1 h'],
	[92, '30 min'],
	[95, '15 min'],
	[98, '7 min 30 s'],
	[101, '3 min 45 s']
];
export const EXPCH = ['8 h', '4 h', '2 h', '1 h', '30 min', '15 min', '7 min 30 s', '3 min 45 s'];
