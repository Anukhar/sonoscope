// Données et corrections des activités.
import { fmtF } from './format.js';
import { HEARING_HIGH, HEARING_LOW, HIGH_CUTOFF, LOW_CUTOFF } from './hearing.js';

// Wang et al. 2021 : limite haute typique de chaque tranche d'âge (tendance de groupe).
export const AGES = [
	[HIGH_CUTOFF, '21-30 ans'],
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

// good : true (juste), false (faux) ou null (réponse révélée avec l'œil, sans point).
// « Juste ! C'était… » / « Non. C'était… » / « Réponse : c'était… »
const lead = (good, tail) => (good === null ? 'Réponse : ' : good ? 'Juste ! ' : 'Non. ') + tail;
const leadCap = (good) => (good === null ? 'Réponse : c' : good ? 'Juste ! C' : 'Non. C');

export function audiogramFeedback(key, good) {
	const prof = APROF[key];
	if (!prof) throw new RangeError(`audiogramFeedback : profil inconnu « ${key} »`);
	return `${leadCap(good)}'était ${ANAME[key]} : ${prof.why}`;
}

// Retour de « Durée d'exposition » pour la question [niveau en dB(A), durée attendue].
export function exposureFeedback([level, duration], good) {
	const steps = (level - 80) / 3;
	return lead(
		good,
		`${level} dB(A), c'est 80 + ${steps} × 3 dB : on divise 8 h par 2, ${steps} fois → ${duration}.`
	);
}

// Retour de « Son ou bruit ? » : { text, freq, note } (trois lignes). waveName : nom du signal en minuscules.
export function soundOrNoiseFeedback(answer, waveName, f, good) {
	const what =
		answer === 'pur'
			? 'un son pur'
			: answer === 'complexe'
				? `un son complexe (${waveName})`
				: answer === 'bruit'
					? `un bruit ${waveName}`
					: null;
	if (what === null) throw new RangeError(`soundOrNoiseFeedback : réponse inconnue « ${answer} »`);
	const why =
		answer === 'pur'
			? 'une seule fréquence, la courbe est une sinusoïde régulière.'
			: answer === 'complexe'
				? "la courbe se répète (elle a une période), mais ce n'est pas une sinusoïde."
				: 'de nombreuses fréquences mélangées, la courbe est irrégulière et ne se répète pas.';
	return {
		text: `${leadCap(good)}'était ${what} : ${why}`,
		freq: answer === 'bruit' ? 'Fréquence : aucune fréquence unique.' : `Fréquence : ${fmtF(f)}.`,
		// En physique, un « bruit » n'a pas de période ; en PSE, c'est aussi tout son gênant.
		note: "En PSE, on appelle aussi « bruit » tout son gênant ou désagréable, même s'il est périodique."
	};
}

// --- Limites du matériel : balayage de 20 Hz à 20 kHz avec deux clics (on commence à entendre, on n'entend plus).
export const LIMIT_MATERIALS = { hp: 'PC', casque: 'Casque', enceinte: 'Enceinte' };
export const LIMIT_PROBLEM =
	"Problématique : le son est à l'écran, pas dans tes oreilles. Oreille ou matériel ?";

// Bande entendue { lo, hi } (Hz, null si inconnue) d'après les deux clics d'un balayage.
// Croissant : 1er clic = début d'audition (bas), 2e = fin (haut). Décroissant : l'inverse.
export function heardBand(dir, marks) {
	if (dir !== 'up' && dir !== 'down') {
		throw new RangeError(`heardBand : « up » ou « down » attendu (reçu « ${dir} »)`);
	}
	const [first = null, second = null] = marks;
	return dir === 'up' ? { lo: first, hi: second } : { lo: second, hi: first };
}

// Phrases (HTML) qui comparent la bande entendue au domaine audible, sans accuser l'oreille ni le matériel.
export function limitDiagnosis({ lo, hi }) {
	const out = [];
	if (lo !== null && lo > LOW_CUTOFF) {
		out.push(`Graves coupés : début à <b>${fmtF(lo)}</b> (attendu ≈ ${HEARING_LOW} Hz).`);
	}
	if (hi !== null && hi < HIGH_CUTOFF) {
		out.push(`Aigus coupés : fin à <b>${fmtF(hi)}</b> (attendu ≈ ${fmtF(HEARING_HIGH)}).`);
	}
	if (hi === null && lo !== null) out.push(`Encore audible à ${fmtF(HEARING_HIGH)}.`);
	if (!out.length && lo !== null) {
		out.push('Tout le domaine audible est entendu.');
	}
	return out;
}

// Compare les essais [{ mat, lo, hi }] faits avec des matériels différents.
export function compareRuns(runs) {
	const mats = new Set(runs.map((r) => r.mat));
	if (mats.size < 2) return 'Essaie un autre matériel pour comparer.';
	const lows = runs.map((r) => r.lo).filter((v) => v !== null),
		highs = runs.map((r) => r.hi).filter((v) => v !== null);
	const spread = (v) => (v.length < 2 ? 1 : Math.max(...v) / Math.min(...v));
	return spread(lows) > 1.5 || spread(highs) > 1.2
		? 'Limite différente selon le matériel : il intervient.'
		: 'Même limite avec les deux matériels : piste oreille ?';
}
