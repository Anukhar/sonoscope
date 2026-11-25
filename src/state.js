// État partagé de l'application : réglages du générateur et de l'oscilloscope, étalonnage.
import { readJSON, remove, writeJSON } from './storage.js';

export const st = {
	f: 440,
	a: 50,
	wave: 'sine',
	tb: 0.5,
	tbAuto: true,
	vs: 1,
	vsAuto: true,
	exam: false,
	ref: null,
	cur: [], // points de mesure (temps en ms)
	nm: [], // noms des points, dans le même ordre
	pending: 0, // ligne vide en attente de saisie dans la liste des points
	sweep: null, // balayage de l'âge de l'oreille en cours
	playing: false
};

// Étalonnage au sonomètre : un par type de signal (sons : référence 1 kHz, puis chaque bruit).
// Valeur par défaut : 70 dB(A) pour un son de 1 kHz à 100 %.
const CAL_KEY = 'gs-cal3';
const defaultCal = () => ({ sine: { L: 70, ok: false } });

function loadCal() {
	const saved = readJSON(CAL_KEY);
	return saved && saved.sine ? saved : defaultCal();
}

// L'objet reste le même pendant toute la session : on le modifie sur place.
export const cal = loadCal();

export function saveCal() {
	writeJSON(CAL_KEY, cal);
}

export function resetCal() {
	for (const k of Object.keys(cal)) delete cal[k];
	Object.assign(cal, defaultCal());
	remove(CAL_KEY);
}
