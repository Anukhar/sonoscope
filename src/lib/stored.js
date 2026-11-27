// Validation stricte des données relues dans le stockage du navigateur : seules les clés connues
// sont acceptées, avec leur type et leurs bornes (une donnée modifiée à la main lève une erreur).
import { NOISES } from './acoustics.js';

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const show = (v) => JSON.stringify(v);

const CAL_KEYS = ['sine', ...NOISES];
const CAL_L = [-100, 250]; // niveau de référence en dB(A), large pour couvrir la pondération A
const CAL_M = [0, 200]; // valeur lue au sonomètre, en dB(A)

function parseCalEntry(key, v) {
	if (!isPlainObject(v)) throw new TypeError(`parseCal : ${key} objet attendu (reçu ${show(v)})`);
	for (const k of Object.keys(v))
		if (!['L', 'm', 'ok'].includes(k))
			throw new RangeError(`parseCal : ${key}.${k} inconnu (attendu L, m ou ok)`);
	if (!Number.isFinite(v.L) || v.L < CAL_L[0] || v.L > CAL_L[1])
		throw new RangeError(
			`parseCal : ${key}.L de ${CAL_L[0]} à ${CAL_L[1]} attendu (reçu ${show(v.L)})`
		);
	if (typeof v.ok !== 'boolean')
		throw new TypeError(`parseCal : ${key}.ok booléen attendu (reçu ${show(v.ok)})`);
	if ('m' in v && (!Number.isFinite(v.m) || v.m <= CAL_M[0] || v.m > CAL_M[1]))
		throw new RangeError(
			`parseCal : ${key}.m de ${CAL_M[0]} à ${CAL_M[1]} attendu (reçu ${show(v.m)})`
		);
	return 'm' in v ? { L: v.L, m: v.m, ok: v.ok } : { L: v.L, ok: v.ok };
}

// Étalonnages : { sine, white?, pink?, … } ; le son de référence (sine) est obligatoire.
export function parseCal(raw) {
	if (!isPlainObject(raw)) throw new TypeError(`parseCal : objet attendu (reçu ${show(raw)})`);
	if (!('sine' in raw)) throw new RangeError('parseCal : étalonnage « sine » manquant');
	const out = {};
	for (const [k, v] of Object.entries(raw)) {
		if (!CAL_KEYS.includes(k))
			throw new RangeError(`parseCal : type « ${k} » inconnu (attendu ${CAL_KEYS.join(', ')})`);
		out[k] = parseCalEntry(k, v);
	}
	return out;
}

// Cases des frises : { [id]: booléen } pour les seuls identifiants attendus.
export function parseToggles(raw, keys) {
	if (!isPlainObject(raw)) throw new TypeError(`parseToggles : objet attendu (reçu ${show(raw)})`);
	const out = {};
	for (const [k, v] of Object.entries(raw)) {
		if (!keys.includes(k))
			throw new RangeError(`parseToggles : case « ${k} » inconnue (attendu ${keys.join(', ')})`);
		if (typeof v !== 'boolean')
			throw new TypeError(`parseToggles : ${k} booléen attendu (reçu ${show(v)})`);
		out[k] = v;
	}
	return out;
}
