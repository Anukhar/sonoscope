// Réglages mémorisés dans le navigateur (localStorage). Le stockage peut être indisponible
// (navigation privée, politique du navigateur) : on le signale dans la console, sans bloquer l'appli.

function guard(action, key, fn) {
	try {
		return fn();
	} catch (err) {
		console.warn(`Stockage local indisponible (${action} « ${key} ») :`, err);
		return null;
	}
}

// Valeur texte, ou null si la clé n'existe pas ou si le stockage est indisponible.
export const readText = (key) => guard('lecture', key, () => localStorage.getItem(key));

export const writeText = (key, value) =>
	guard('écriture', key, () => localStorage.setItem(key, value));

export const remove = (key) => guard('suppression', key, () => localStorage.removeItem(key));

// Valeur JSON, ou null si la clé n'existe pas. Un JSON illisible est signalé puis ignoré.
export function readJSON(key) {
	const raw = readText(key);
	if (raw === null) return null;
	try {
		return JSON.parse(raw);
	} catch (err) {
		console.warn(`Réglage « ${key} » illisible, ignoré :`, err);
		return null;
	}
}

export const writeJSON = (key, value) => writeText(key, JSON.stringify(value));
