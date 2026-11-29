// État partagé de l'application : réglages du générateur et de l'oscilloscope, étalonnage.
import { readJSON, writeJSON } from './storage.js';
import { parseCal } from './lib/stored.js';

export const st = {
	f: 440,
	preset: null, // fréquence du bouton de référence cliqué (enfoncé tant que la fréquence n'a pas changé)
	lvlPreset: null, // niveau (dB) du bouton de référence cliqué (enfoncé tant que le niveau n'a pas changé)
	a: 50,
	wave: 'sine',
	tb: 1, // ms/div : 440 Hz tient en 2,3 périodes
	tbAuto: false, // réglage à la main par défaut, comme sur un vrai oscilloscope
	vs: 0.5, // V/div
	vsAuto: false,
	posX: 0, // position horizontale de la courbe (divisions, vers la droite)
	posY: 0, // position verticale de la courbe (divisions, vers le haut)
	trace: true, // trace entière affichée (sous le spot, elle est estompée)
	spot: false, // spot : point lumineux animé qui balaie l'écran
	spotPhase: 0, // position du spot sur l'écran, de 0 à 1
	sw: 2, // durée d'un balayage (s)
	swAuto: true,
	swReal: false, // balayage à la vitesse réelle (10 × base de temps) : la trace paraît continue
	exam: false,
	refs: [], // tracés mémorisés (2 au plus) : { f, a, wave, color, slot }
	cur: [], // points de mesure (temps en ms)
	nm: [], // noms des points, dans le même ordre
	pending: 0, // ligne vide en attente de saisie dans la liste des points
	sweep: null, // balayage en cours (âge de l'oreille ou limites du matériel) : { owner, dir, from, to, t0, dur }
	playing: false
};

// Étalonnage au sonomètre : un par type de signal (sons : référence 1 kHz, puis chaque bruit).
// Valeur par défaut : 70 dB(A) pour un son de 1 kHz à 100 %.
// gs-cal4 : chaque étalonnage garde aussi la valeur lue au sonomètre (m, en dB(A)).
const CAL_KEY = 'gs-cal4';
const defaultCal = () => ({ sine: { L: 70, ok: false } });

function loadCal() {
	const saved = readJSON(CAL_KEY);
	if (saved === null) return defaultCal();
	try {
		return parseCal(saved);
	} catch (err) {
		console.warn('Étalonnage enregistré invalide, valeur par défaut rétablie :', err);
		return defaultCal();
	}
}

// L'objet reste le même pendant toute la session : on le modifie sur place.
export const cal = loadCal();

export function saveCal() {
	writeJSON(CAL_KEY, cal);
}

// Efface la calibration d'un seul type de signal ; le son de référence revient à sa valeur par défaut.
export function clearCal(key) {
	if (!(key in cal)) throw new RangeError(`clearCal : type calibré attendu (reçu ${key})`);
	if (key === 'sine') cal.sine = defaultCal().sine;
	else delete cal[key];
	saveCal();
}
