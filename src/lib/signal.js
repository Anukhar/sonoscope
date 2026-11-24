// Forme d'onde normalisée (-1 à 1) pour une phase en périodes.
export function wave(type, ph) {
	const p = ph - Math.floor(ph);
	if (type === 'square') return p < 0.5 ? 1 : -1;
	if (type === 'triangle') return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * p));
	if (type === 'sawtooth') return 2 * ((p + 0.5) % 1) - 1;
	return Math.sin(2 * Math.PI * p);
}
