// Audiogramme fictif (jamais une mesure) : tirage d'un profil et dessin du graphique en SVG.
import { APROF, AF } from './exercises.js';
import { pick } from './random.js';

const MIN_DB = -5; // un seuil ne descend pas sous -5 dB HL

// Variante d'un profil : chaque seuil varie de -5, 0 ou +5 dB. La conduction osseuse n'est jamais
// moins bonne que l'aérienne ; pour la surdité de transmission, elle reste la plus basse des deux.
export function randomAudiogram(key, rnd = Math.random) {
	const prof = APROF[key];
	if (!prof) throw new RangeError(`randomAudiogram : profil inconnu « ${key} »`);
	const jitter = (v) => (v === null ? null : Math.max(MIN_DB, v + Math.round(rnd() * 2 - 1) * 5));
	const ac = prof.ac.map(jitter);
	const bc = prof.bc.map((v, i) =>
		v === null
			? null
			: prof.ans === 'trans'
				? Math.min(jitter(v), ac[i])
				: Math.max(MIN_DB, ac[i] - pick([0, 5], rnd))
	);
	return { ac, bc };
}

// Taille du graphique selon celle de l'écran (valeurs de repli si l'écran n'est pas encore mesuré).
export const audiogramSize = (fw, fh) => ({
	W: Math.max(600, Math.round(fw || 1000)),
	H: Math.max(420, Math.round(fh || 640))
});

// Graphique complet (balise <svg>) pour { ac, bc } : seuils en dB HL par fréquence de AF.
export function audiogramSvg({ ac, bc }, W, H) {
	if (ac.length !== AF.length || bc.length !== AF.length) {
		throw new RangeError(
			`audiogramSvg : ${AF.length} seuils par conduction attendus (reçu ${ac.length} et ${bc.length})`
		);
	}
	const L = 90,
		Rr = 40,
		T = 90,
		B = 70,
		pw = W - L - Rr,
		ph = H - T - B;
	const X = (i) => L + (i / (AF.length - 1)) * pw,
		Y = (db) => T + ((db + 10) / 130) * ph;
	let g = '';
	g += `<rect x="${L}" y="${Y(-10)}" width="${pw}" height="${Y(20) - Y(-10)}" fill="#d9efe0"/>`;
	for (let db = -10; db <= 120; db += 10) {
		g += `<line x1="${L}" x2="${L + pw}" y1="${Y(db)}" y2="${Y(db)}" stroke="#c8cdc9" stroke-width="${db === 0 ? 2 : 1}"/>`;
		g += `<text x="${L - 12}" y="${Y(db) + 7}" text-anchor="end" font-size="17" fill="#4a5256">${db}</text>`;
	}
	AF.forEach((f, i) => {
		g += `<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${T + ph}" stroke="#c8cdc9"/>`;
		g += `<text x="${X(i)}" y="${T - 14}" text-anchor="middle" font-size="17" fill="#4a5256">${f >= 1000 ? f / 1000 + ' k' : f}</text>`;
	});
	g += `<text x="${L + pw}" y="30" text-anchor="end" font-size="19" fill="#1c2023" font-weight="600">Fréquence (Hz)</text>`;
	g += `<text transform="translate(26 ${T + ph / 2}) rotate(-90)" text-anchor="middle" font-size="19" fill="#1c2023" font-weight="600">Seuil d'audition (dB HL)</text>`;
	const air = ac.map((v, i) => [X(i), Y(v)]);
	g += `<polyline points="${air.map((q) => q.join(',')).join(' ')}" fill="none" stroke="#c8423c" stroke-width="4"/>`;
	air.forEach(([x, y]) => (g += `<circle cx="${x}" cy="${y}" r="9" fill="#c8423c"/>`));
	const bone = bc.map((v, i) => (v === null ? null : [X(i), Y(v)])).filter(Boolean);
	g += `<polyline points="${bone.map((q) => q.join(',')).join(' ')}" fill="none" stroke="#1f6fb8" stroke-width="3.5" stroke-dasharray="12 8"/>`;
	bone.forEach(([x, y]) => (g += `<circle cx="${x}" cy="${y}" r="8" fill="#1f6fb8"/>`));
	g += `<g font-size="17" fill="#1c2023"><line x1="${L + 6}" x2="${L + 40}" y1="${H - 29}" y2="${H - 29}" stroke="#c8423c" stroke-width="4"/><circle cx="${L + 23}" cy="${H - 29}" r="8" fill="#c8423c"/><text x="${L + 50}" y="${H - 23}">conduction aérienne (casque)</text>`;
	g += `<line x1="${L + 320}" x2="${L + 354}" y1="${H - 29}" y2="${H - 29}" stroke="#1f6fb8" stroke-width="3.5" stroke-dasharray="8 5"/><circle cx="${L + 337}" cy="${H - 29}" r="7" fill="#1f6fb8"/><text x="${L + 364}" y="${H - 23}">conduction osseuse (vibreur)</text>`;
	g += `</g><g font-size="17" fill="#1c2023"><rect x="${L}" y="16" width="26" height="16" fill="#d9efe0" stroke="#9fcfb0"/><text x="${L + 34}" y="30">audition normale (0 à 20 dB)</text></g>`;
	return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" font-family="Barlow, sans-serif">${g}</svg>`;
}
