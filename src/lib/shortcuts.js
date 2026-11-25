// Raccourcis clavier du générateur : ← → changent la fréquence, ↑ ↓ l'intensité.
// Sans Maj : un demi-ton (fréquence) ou 1 dB ; avec Maj : une octave ou 6 dB.

const SEMITONE = 2 ** (1 / 12);
const MIN_DB = -60;

// Nouvelle fréquence après ← ou →.
export function nextFrequency(f, key, shift) {
	if (key !== 'ArrowRight' && key !== 'ArrowLeft') {
		throw new RangeError(`nextFrequency : ArrowLeft ou ArrowRight attendu (reçu « ${key} »)`);
	}
	return f * (shift ? 2 : SEMITONE) ** (key === 'ArrowRight' ? 1 : -1);
}

// Nouvelle intensité (en %) après ↑ ou ↓, `relDb` étant l'intensité actuelle en dB (de -60 à 0).
export function nextLevel(relDb, key, shift) {
	if (key !== 'ArrowUp' && key !== 'ArrowDown') {
		throw new RangeError(`nextLevel : ArrowUp ou ArrowDown attendu (reçu « ${key} »)`);
	}
	const d = Math.max(MIN_DB, Math.min(0, relDb + (shift ? 6 : 1) * (key === 'ArrowUp' ? 1 : -1)));
	return 100 * 10 ** (d / 20);
}
