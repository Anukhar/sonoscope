// Forme d'onde normalisée (-1 à 1) pour une phase en périodes.
export function wave(type, ph) {
	const p = ph - Math.floor(ph);
	if (type === 'square') return p < 0.5 ? 1 : -1;
	if (type === 'triangle') return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * p));
	if (type === 'sawtooth') return 2 * ((p + 0.5) % 1) - 1;
	return Math.sin(2 * Math.PI * p);
}

// Amplitude (u.a.) du signal `s` = { wave, f, a } à l'instant t (ms).
// `noise` = { tables: {type: échantillons}, sr } pour les bruits, lus en boucle.
export function signalAt(s, t, noise) {
	let v;
	if (s.wave in noise.tables) {
		const arr = noise.tables[s.wave];
		v = arr[Math.floor((t / 1000) * noise.sr) % arr.length];
	} else {
		v = wave(s.wave, (s.f * t) / 1000);
	}
	return ((3 * s.a) / 100) * v;
}
