// Spot de l'oscilloscope : un point qui balaie l'écran de gauche à droite, avec une traînée qui s'estompe.

export const SWEEPS = [0.5, 1, 2, 5, 10]; // durée d'un balayage de l'écran, en secondes
export const AUTO_SWEEP = 1; // le spot parcourt l'écran en 1 s : on le suit, et l'onde reste lisible
export const PERSISTENCE = 0.3; // durée de la traînée en réglage manuel (rémanence), en secondes
export const MAX_DT = 0.05; // pas de temps maximal : évite un saut après un onglet en veille

export const currentSweep = (s) => (s.swAuto ? AUTO_SWEEP : s.sw);

// Fraction de l'écran couverte par la traînée. En Auto, elle couvre tout l'écran : on voit l'onde
// entière, comme sur un oscilloscope dont la rémanence dure au moins un balayage.
export function trailFraction(sweep, auto = false) {
	if (!(sweep > 0)) throw new RangeError(`trailFraction : durée positive attendue (reçu ${sweep})`);
	return auto ? 1 : Math.min(1, PERSISTENCE / sweep);
}

// Nouvelle phase (0 à 1) après dt secondes : la vitesse du spot ne dépend pas du taux de rafraîchissement.
export function advancePhase(phase, dt, sweep) {
	if (!(dt >= 0)) throw new RangeError(`advancePhase : pas de temps positif attendu (reçu ${dt})`);
	if (!(sweep > 0))
		throw new RangeError(`advancePhase : durée de balayage positive attendue (reçu ${sweep})`);
	const p = phase + Math.min(dt, MAX_DT) / sweep;
	return p - Math.floor(p);
}

// Couches dessinées à l'écran : trace entière (full, estompée sous un spot lent : dim) et spot animé (spot).
// À la vitesse réelle, le spot va si vite que l'œil voit une trace continue.
export function screenLayers({ trace, spot, swReal }) {
	if (typeof trace !== 'boolean' || typeof spot !== 'boolean')
		throw new TypeError(`screenLayers : trace et spot booléens attendus (reçu ${trace}, ${spot})`);
	const slow = spot && !swReal;
	return { full: trace || (spot && !slow), dim: trace && slow, spot: slow };
}
