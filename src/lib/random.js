// Tirages aléatoires des activités. `rnd` retourne un nombre dans [0, 1[ (Math.random par défaut) :
// on peut l'injecter pour obtenir des tirages reproductibles dans les tests.

export function pick(list, rnd = Math.random) {
	if (!Array.isArray(list) || list.length === 0) {
		throw new TypeError(`pick : liste non vide attendue (reçu ${JSON.stringify(list)})`);
	}
	return list[Math.floor(rnd() * list.length)];
}

// Fréquence mystère de « Calcul de fréquence » : de 100 Hz à 8 kHz, au multiple de 10 Hz, tirée à
// l'échelle logarithmique.
export const mysteryFrequency = (rnd = Math.random) =>
	Math.round((100 * 10 ** (rnd() * Math.log10(80))) / 10) * 10;

// Niveau du signal mystère, en % (de 30 à 90).
export const mysteryLevel = (rnd = Math.random) => 30 + Math.round(rnd() * 60);

// Fréquence de « Son ou bruit ? » : de 150 Hz à 3 kHz, au multiple de 10 Hz.
export const quizFrequency = (rnd = Math.random) =>
	Math.round((150 * 10 ** (rnd() * Math.log10(20))) / 10) * 10;

// Élément de la liste différent du précédent (comparaison par `same`), pour ne pas répéter une question.
// Une liste d'un seul élément le retourne toujours.
export function pickDifferent(list, previous, rnd = Math.random, same = (a, b) => a === b) {
	if (list.length === 1) return list[0];
	let item;
	do {
		item = pick(list, rnd);
	} while (previous !== null && previous !== undefined && same(item, previous));
	return item;
}
