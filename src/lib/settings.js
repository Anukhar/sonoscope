// Préférences de l'utilisateur (fenêtre ⚙ Réglages) : valeurs par défaut et validation.
// sounds : bruits des commandes ; volume : 0 à 100 % (40 % = niveau d'origine) ;
// sndPush / sndDetent / sndRadio : boutons de référence, crans des sélecteurs, boutons radio et listes ;
// tipSeconds : durée d'affichage de la bulle des niveaux (3 à 15 s).
export const SETTINGS_DEFAULTS = Object.freeze({
	sounds: true,
	volume: 40,
	sndPush: true,
	sndDetent: true,
	sndRadio: true,
	tipSeconds: 10
});

const BOOLEANS = ['sounds', 'sndPush', 'sndDetent', 'sndRadio'];
const RANGES = { volume: [0, 100], tipSeconds: [3, 15] };

// Complète les clés absentes par les valeurs par défaut ; erreur pour une clé inconnue ou une valeur invalide.
export function parseSettings(raw) {
	if (raw === null || raw === undefined) return { ...SETTINGS_DEFAULTS };
	if (typeof raw !== 'object' || Array.isArray(raw))
		throw new TypeError(`parseSettings : objet attendu (reçu ${JSON.stringify(raw)})`);
	const out = { ...SETTINGS_DEFAULTS };
	for (const [k, v] of Object.entries(raw)) {
		if (BOOLEANS.includes(k)) {
			if (typeof v !== 'boolean')
				throw new TypeError(`parseSettings : ${k} booléen attendu (reçu ${JSON.stringify(v)})`);
		} else if (k in RANGES) {
			const [lo, hi] = RANGES[k];
			if (!Number.isFinite(v) || v < lo || v > hi)
				throw new RangeError(
					`parseSettings : ${k} de ${lo} à ${hi} attendu (reçu ${JSON.stringify(v)})`
				);
		} else throw new RangeError(`parseSettings : réglage inconnu « ${k} »`);
		out[k] = v;
	}
	return out;
}
