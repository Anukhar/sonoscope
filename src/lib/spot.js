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

// Durée réelle d'un balayage : 10 divisions × la base de temps (ms/div).
export function realSweep(tb) {
	if (!(tb > 0)) throw new RangeError(`realSweep : base de temps positive attendue (reçu ${tb})`);
	return (10 * tb) / 1000;
}

// Rapport entre la durée affichée d'un balayage et sa durée réelle (> 1 : ralenti).
export const slowdown = (sweep, tb) => sweep / realSweep(tb);
