// Mise en forme des nombres et des unités, en notation française.

export const nf = (x, d) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });

export const fmtF = (f) =>
	f < 10 ? nf(f, 1) + ' Hz' : f < 1000 ? nf(Math.round(f), 0) + ' Hz' : nf(f / 1000, 2) + ' kHz';

export const fmtT = (ms) =>
	ms < 1 ? nf(ms * 1000, ms * 1000 < 10 ? 1 : 0) + ' µs' : nf(ms, ms < 10 ? 2 : 1) + ' ms';

// null : silence ; undefined : pas de valeur (ultrasons, hors pondération A).
export const fmtDB = (v) =>
	v === null ? 'Silence' : v === undefined ? '— dB(A)' : nf(Math.round(v), 0) + ' dB(A)';

// Durée en heures (nombre) -> « 1 h 30 min », « 7,5 min », « 45 s ».
export function fmtDur(h) {
	if (h >= 1) {
		const hh = Math.floor(h),
			mm = Math.round((h - hh) * 60);
		return mm ? `${hh} h ${mm} min` : `${hh} h`;
	}
	const m = h * 60;
	return m >= 1 ? nf(m, m < 10 ? 1 : 0) + ' min' : Math.max(1, Math.round(m * 60)) + ' s';
}

// Amplitude avec signe moins typographique : « −1,5 ».
export const fmtU = (v) => (v < 0 ? '−' : '') + nf(Math.abs(v), 2);
