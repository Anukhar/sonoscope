import { describe, expect, it } from 'vitest';
import {
	LOUD_LEVEL,
	calibrationNote,
	domainOf,
	isLoud,
	levelText,
	noiseDescription,
	pitchOf,
	readoutTexts
} from '../src/lib/readouts.js';
import { nextFrequency, nextLevel } from '../src/lib/shortcuts.js';
import { currentSensitivity, currentTimebase } from '../src/lib/scales.js';

const n = (s) => s.replace(new RegExp('[\\u202f\\u00a0]', 'g'), ' ');

describe('domaine et hauteur', () => {
	it('domaine : infrason sous 20 Hz, ultrason au-dessus de 20 kHz', () => {
		expect(domainOf(19.9)).toBe('Infrason');
		expect(domainOf(20)).toBe('Audible');
		expect(domainOf(20000)).toBe('Audible');
		expect(domainOf(20001)).toBe('Ultrason');
	});
	it('hauteur : grave < 200 Hz, médium jusqu’à 2 kHz, aigu au-delà', () => {
		expect(pitchOf(199)).toBe('Grave');
		expect(pitchOf(200)).toBe('Médium');
		expect(pitchOf(2000)).toBe('Médium');
		expect(pitchOf(2001)).toBe('Aigu');
		expect(pitchOf(10)).toBe('Inaudible');
		expect(pitchOf(25000)).toBe('Inaudible');
	});
});

describe('readoutTexts', () => {
	it('son : période, fréquence, domaine, hauteur', () => {
		const t = readoutTexts(440, 'sine');
		expect(t).toEqual({ T: '2,27 ms', F: '440 Hz', D: 'Audible', H: 'Médium' });
	});
	it('bruit : ni période ni fréquence', () => {
		expect(readoutTexts(440, 'pink')).toEqual({ T: '—', F: '—', D: 'Bruit rose', H: 'Aucune' });
	});
	it('erreur explicite pour une fréquence invalide', () => {
		expect(() => readoutTexts(0, 'sine')).toThrow(RangeError);
		expect(() => readoutTexts(NaN, 'sine')).toThrow(/reçu NaN/);
	});
});

describe('niveau et notes', () => {
	it('« ≈ » tant que le son n’est pas calibré, jamais pour le silence ou les ultrasons', () => {
		expect(n(levelText(72.4, false))).toBe('≈ 72 dB(A)');
		expect(levelText(72.4, true)).toBe('72 dB(A)');
		expect(levelText(null, false)).toBe('Silence');
		expect(levelText(undefined, false)).toBe('— dB(A)');
	});
	it('note d’étalonnage selon l’état et le type de signal', () => {
		expect(calibrationNote(true, false)).toMatch(/sonomètre/);
		expect(calibrationNote(false, false)).toMatch(/ce son/);
		expect(calibrationNote(false, true)).toMatch(/ce bruit/);
	});
	it('description d’un bruit, première lettre en minuscule', () => {
		expect(noiseDescription('brown')).toMatch(/^Bruit brun : énergie surtout dans les graves/);
		expect(() => noiseDescription('sine')).toThrow(RangeError);
	});
	it('alerte au-delà de 85 dB(A), seulement pendant que le son joue', () => {
		expect(LOUD_LEVEL).toBe(85);
		expect(isLoud(true, 85.1)).toBe(true);
		expect(isLoud(true, 85)).toBe(false);
		expect(isLoud(false, 100)).toBe(false);
		expect(isLoud(true, null)).toBe(false);
		expect(isLoud(true, undefined)).toBe(false);
	});
});

describe('raccourcis clavier', () => {
	it('→ monte d’un demi-ton, Maj+→ d’une octave, ← descend', () => {
		expect(nextFrequency(440, 'ArrowRight', false)).toBeCloseTo(466.16, 1);
		expect(nextFrequency(440, 'ArrowRight', true)).toBeCloseTo(880, 6);
		expect(nextFrequency(440, 'ArrowLeft', true)).toBeCloseTo(220, 6);
		expect(nextFrequency(440, 'ArrowLeft', false)).toBeCloseTo(415.3, 1);
	});
	it('↑ ↓ : ±1 dB, ±6 dB avec Maj, bornés entre -60 et 0 dB', () => {
		expect(nextLevel(-10, 'ArrowUp', false)).toBeCloseTo(100 * 10 ** (-9 / 20), 6);
		expect(nextLevel(-10, 'ArrowDown', true)).toBeCloseTo(100 * 10 ** (-16 / 20), 6);
		expect(nextLevel(0, 'ArrowUp', true)).toBeCloseTo(100, 6);
		expect(nextLevel(-60, 'ArrowDown', false)).toBeCloseTo(0.1, 6);
	});
	it('erreur explicite pour une autre touche', () => {
		expect(() => nextFrequency(440, 'a', false)).toThrow(/reçu « a »/);
		expect(() => nextLevel(0, 'ArrowLeft', false)).toThrow(RangeError);
	});
});

describe('réglages en vigueur', () => {
	const s = { f: 440, a: 50, tb: 5, tbAuto: false, vs: 2, vsAuto: false };
	it('manuels : les valeurs réglées', () => {
		expect(currentTimebase(s)).toBe(5);
		expect(currentSensitivity(s)).toBe(2);
	});
	it('automatiques : calculés d’après la fréquence et l’intensité', () => {
		expect(currentTimebase({ ...s, tbAuto: true })).toBe(1);
		expect(currentSensitivity({ ...s, vsAuto: true })).toBe(0.5);
	});
});
