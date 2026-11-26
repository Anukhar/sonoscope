// Tracés mémorisés pour comparer deux sons. Chaque tracé occupe une place (slot), qui fixe son
// pointillé, et reçoit une couleur tirée au hasard parmi celles qui restent libres.
import { fmtF } from './format.js';
import { isNoise } from './acoustics.js';
import { VLAB } from './waves.js';

// Couleurs lisibles par les daltoniens (palette d'Okabe et Ito) et distinctes du vert de la trace
// et du bleu des points de mesure : orange, rose violacé, blanc.
export const TRACE_COLORS = ['--ref1', '--ref2', '--ref3'];
// Un pointillé différent par place : les deux tracés se distinguent aussi sans les couleurs.
export const TRACE_DASHES = [
	[8, 6],
	[2, 5]
];
export const MAX_TRACES = TRACE_DASHES.length;

// Ajoute le signal `s` = { f, a, wave } ; `rand` ∈ [0, 1[ choisit la couleur. Erreur si la liste est
// pleine ou si `s` est un bruit (sa courbe, aléatoire, ne se compare pas).
export function addTrace(list, s, rand) {
	if (list.length >= MAX_TRACES) {
		throw new RangeError(`addTrace : ${MAX_TRACES} tracés au plus (déjà ${list.length})`);
	}
	if (isNoise(s.wave)) throw new RangeError(`addTrace : un bruit ne se mémorise pas (${s.wave})`);
	if (!(rand >= 0 && rand < 1)) throw new RangeError(`addTrace : rand dans [0, 1[ (reçu ${rand})`);
	const usedSlots = list.map((t) => t.slot),
		usedColors = list.map((t) => t.color);
	const slot = TRACE_DASHES.findIndex((_, i) => !usedSlots.includes(i));
	const free = TRACE_COLORS.map((_, i) => i).filter((i) => !usedColors.includes(i));
	const color = free[Math.floor(rand * free.length)];
	return [...list, { f: s.f, a: s.a, wave: s.wave, slot, color }];
}

// Retire le tracé de la place `slot` ; retourne la nouvelle liste (erreur s'il n'existe pas).
export function removeTrace(list, slot) {
	if (!list.some((t) => t.slot === slot)) {
		throw new RangeError(`removeTrace : aucun tracé à la place ${slot}`);
	}
	return list.filter((t) => t.slot !== slot);
}

// Texte de légende : « 440 Hz », « 440 Hz · Carré », « Bruit rose » ; « ? » si les valeurs sont cachées.
export function traceLabel(s, hidden) {
	if (hidden) return '?';
	if (isNoise(s.wave)) return 'Bruit ' + VLAB[s.wave].toLowerCase();
	return s.wave === 'sine' ? fmtF(s.f) : `${fmtF(s.f)} · ${VLAB[s.wave]}`;
}
