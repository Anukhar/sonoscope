import { describe, expect, it } from 'vitest';
import { A_MIN, amplitudeForLevel, levelReachable, parseTyped } from '../src/lib/typed.js';

describe('parseTyped', () => {
	it('nombre avec virgule ou point, unité facultative', () => {
		expect(parseTyped('440')).toBe(440);
		expect(parseTyped(' 12,5 ')).toBe(12.5);
		expect(parseTyped('440 Hz')).toBe(440);
		expect(parseTyped('62 dB(A)')).toBe(62);
		expect(parseTyped('62dB')).toBe(62);
	});
	it('« k » ou « kHz » multiplie par 1000 si permis', () => {
		expect(parseTyped('2k', { kilo: true })).toBe(2000);
		expect(parseTyped('1,5 kHz', { kilo: true })).toBe(1500);
		expect(parseTyped('2k')).toBeNull();
	});
	it('texte non numérique : null ; autre type : erreur', () => {
		expect(parseTyped('')).toBeNull();
		expect(parseTyped('abc')).toBeNull();
		expect(parseTyped('4 4 0')).toBeNull();
		expect(() => parseTyped(440)).toThrow(/texte attendu/);
	});
});

describe('amplitudeForLevel', () => {
	it('inverse 20 log10(a / 100)', () => {
		expect(amplitudeForLevel(70, 70)).toBeCloseTo(100);
		expect(amplitudeForLevel(64, 70)).toBeCloseTo(50.12, 2);
		expect(amplitudeForLevel(50, 70)).toBeCloseTo(10);
	});
	it('bornée à la course du curseur', () => {
		expect(amplitudeForLevel(90, 70)).toBe(100);
		expect(amplitudeForLevel(0, 70)).toBe(A_MIN);
	});
	it('erreur explicite si un niveau manque', () => {
		expect(() => amplitudeForLevel(60, undefined)).toThrow(/niveaux numériques/);
	});
});

describe('levelReachable', () => {
	it('de L100 − 60 à L100 (à 0,5 dB près)', () => {
		expect(levelReachable(70, 70)).toBe(true);
		expect(levelReachable(10, 70)).toBe(true);
		expect(levelReachable(80, 70)).toBe(false);
		expect(levelReachable(9, 70)).toBe(false);
		expect(levelReachable(85, 95)).toBe(true);
	});
	it('erreur pour un niveau non numérique', () => {
		expect(() => levelReachable(80, undefined)).toThrow(RangeError);
	});
});
