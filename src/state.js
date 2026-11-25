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
	spot: false, // affichage en spot (balayage animé) plutôt que la trace entière
	spotPhase: 0, // position du spot sur l'écran, de 0 à 1
	sw: 2, // durée d'un balayage (s)
	swAuto: true,
	swReal: false, // balayage à la vitesse réelle (10 × base de temps) : la trace paraît continue
	exam: false,
	ref: null,
	cur: [], // points de mesure (temps en ms)
	nm: [], // noms des points, dans le même ordre
	pending: 0, // ligne vide en attente de saisie dans la liste des points
	sweep: null, // balayage en cours (âge de l'oreille ou limites du matériel) : { owner, dir, from, to, t0, dur }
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
