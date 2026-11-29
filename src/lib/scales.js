// Échelles : fréquence (curseur logarithmique, frise), base de temps, sensibilité, niveau sonore.

export const FMIN = 10;
export const FMAX = 22000;
const LR = Math.log10(FMAX / FMIN);

export const TBS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50]; // ms/div
export const VSS = [0.1, 0.2, 0.5, 1, 2, 5]; // V/div
export const POS_X_MAX = 5; // divisions : demi-écran
export const POS_Y_MAX = 4;

// Curseur (0 à 1000) <-> fréquence (10 Hz à 22 kHz), échelle logarithmique.
export const s2f = (s) => FMIN * 10 ** ((s / 1000) * LR);
export const f2s = (f) => (1000 * Math.log10(f / FMIN)) / LR;

// Fréquence du curseur arrondie à un nombre entier de hertz d'au plus 3 chiffres significatifs (443 Hz, 1 250 Hz,
// 12 500 Hz) : la valeur jouée est celle affichée, et f = 1 / T tombe juste.
export function roundSliderFrequency(f) {
	if (!Number.isFinite(f) || f <= 0)
		throw new RangeError(`roundSliderFrequency : fréquence positive attendue (reçu ${f})`);
	const step = f < 1000 ? 1 : f < 10000 ? 10 : 100;
	return Math.min(FMAX, Math.max(FMIN, Math.round(f / step) * step));
}

// Frise des fréquences : 0,1 Hz à 300 kHz, position en %.
export const XLO = 0.1;
export const XHI = 300000;
const XL = Math.log10(XHI / XLO);
export const px = (f) => Math.max(0, Math.min(100, (Math.log10(f / XLO) / XL) * 100));

// Échelle des niveaux : 0 à 130 dB(A), position en %.
export const dbx = (L) => Math.max(0, Math.min(100, (L / 130) * 100));

// Base de temps automatique : environ 2,5 périodes sur les 10 divisions.
export function autoTimebase(f) {
	const target = (2.5 * (1000 / f)) / 10;
	return TBS.find((v) => v >= target) || TBS[TBS.length - 1];
}

// Sensibilité automatique : le signal (amplitude 3 V à 100 %) tient dans 3,5 divisions.
export function autoSensitivity(a) {
	const volts = (3 * a) / 100;
	if (!volts) return 1;
	return VSS.find((v) => volts / v <= 3.5) || VSS[VSS.length - 1];
}

// Amplitude relative en dB par rapport à 100 %, bornée à -60.
export const rel = (a) => (a > 0 ? Math.max(-60, Math.round(20 * Math.log10(a / 100))) : -60);

// Base de temps et sensibilité en vigueur : automatiques ou réglées à la main (s = { f, a, tb, tbAuto, vs, vsAuto }).
export const currentTimebase = (s) => (s.tbAuto ? autoTimebase(s.f) : s.tb);
export const currentSensitivity = (s) => (s.vsAuto ? autoSensitivity(s.a) : s.vs);
