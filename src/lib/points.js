// Points de mesure de l'oscilloscope : noms, ajout, suppression, géométrie des clics.
// Les points sont dans `st.cur` (temps en ms) et leurs noms dans `st.nm`, dans le même ordre.

// 4 points suffisent : 2 pour une période, 2 de plus pour en mesurer plusieurs.
export const MAXPT = 4;

// Nom saisi, sinon lettre selon la position (A, B, C…).
export const pointName = (st, i) => st.nm[i] || String.fromCharCode(65 + i);

// Première lettre libre (un point supprimé libère la sienne), « ? » si les 26 sont prises.
export function nextName(names) {
	for (let c = 65; c < 91; c++) {
		const L = String.fromCharCode(c);
		if (!names.includes(L)) return L;
	}
	return '?';
}

// Ajoute un point au temps t (ms) ; retourne false si le maximum est atteint.
export function addPoint(st, t) {
	if (!Number.isFinite(t)) throw new TypeError(`addPoint : temps invalide (reçu ${t})`);
	if (st.cur.length >= MAXPT) return false;
	st.cur.push(t);
	st.nm.push(nextName(st.nm));
	return true;
}

export function deletePoint(st, i) {
	if (!Number.isInteger(i) || i < 0 || i >= st.cur.length) {
		throw new RangeError(
			`deletePoint : indice entre 0 et ${st.cur.length - 1} attendu (reçu ${i})`
		);
	}
	st.cur.splice(i, 1);
	st.nm.splice(i, 1);
}

export function clearPoints(st) {
	st.cur = [];
	st.nm = [];
}

function checkGeometry(width, span) {
	if (!(width > 0)) throw new RangeError(`largeur positive attendue (reçu ${width})`);
	if (!(span > 0)) throw new RangeError(`durée affichée positive attendue (reçu ${span})`);
}

// Temps (ms) sous le pointeur : x en pixels dans l'écran de largeur `width`, durée affichée `span`.
export function timeAtX(x, width, span) {
	checkGeometry(width, span);
	return Math.max(0, Math.min(1, x / width)) * span;
}

// Indice du point le plus proche de x (à `tol` pixels au plus), ou -1.
export function nearestPoint(times, x, width, span, tol) {
	checkGeometry(width, span);
	let best = -1,
		bd = tol;
	times.forEach((t, i) => {
		const d = Math.abs((t / span) * width - x);
		if (d <= bd) {
			bd = d;
			best = i;
		}
	});
	return best;
}

// Temps affiché dans un champ : arrondi au µs.
export const msVal = (t) => String(Math.round(t * 1000) / 1000);
