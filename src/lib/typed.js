// Valeurs tapées directement sur l'affichage (fréquence, niveau sonore).

// Nombre tapé : virgule ou point, unité facultative ; « k » ou « kHz » multiplie par 1000.
// Retourne null si le texte n'est pas un nombre (la saisie est alors ignorée).
export function parseTyped(text, { kilo = false } = {}) {
	if (typeof text !== 'string') throw new TypeError(`parseTyped : texte attendu (reçu ${text})`);
	const m = text
		.trim()
		.replace(',', '.')
		.match(/^([-+]?\d+(?:\.\d+)?|[-+]?\.\d+)\s*(k)?\s*(?:hz|db(?:\s*\(?a\)?)?)?$/i);
	if (!m) return null;
	if (m[2] && !kilo) return null;
	return Number(m[1]) * (m[2] ? 1000 : 1);
}

export const A_MIN = 100 * 10 ** (-60 / 20); // bas du curseur de niveau (−60 dB)

// Amplitude (en %, de A_MIN à 100) qui donne le niveau visé, sachant le niveau à 100 % (L100).
// Le niveau suit 20 log10(a / 100) : on inverse, puis on borne à la course du curseur.
export function amplitudeForLevel(target, L100) {
	if (!Number.isFinite(target) || !Number.isFinite(L100))
		throw new RangeError(
			`amplitudeForLevel : niveaux numériques attendus (reçu ${target}, ${L100})`
		);
	return Math.min(100, Math.max(A_MIN, 100 * 10 ** ((target - L100) / 20)));
}

// Niveau de référence (dB(A)) atteignable avec le curseur, sachant le niveau à 100 % (L100) :
// de L100 − 60 à L100, à 0,5 dB près (arrondi de l'affichage).
export function levelReachable(target, L100) {
	if (!Number.isFinite(target) || !Number.isFinite(L100))
		throw new RangeError(`levelReachable : niveaux numériques attendus (reçu ${target}, ${L100})`);
	return target <= L100 + 0.5 && target >= L100 - 60 - 0.5;
}
