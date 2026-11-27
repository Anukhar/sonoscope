import { describe, expect, it } from 'vitest';
import {
	FMAX,
	FMIN,
	VSS,
	autoSensitivity,
	autoTimebase,
	dbx,
	f2s,
	px,
	rel,
	roundSliderFrequency,
	s2f
} from '../src/lib/scales.js';

describe('scales', () => {
	it('curseur <-> fréquence : bornes et aller-retour', () => {
		expect(s2f(0)).toBeCloseTo(FMIN);
		expect(s2f(1000)).toBeCloseTo(FMAX);
		for (const f of [10, 20, 440, 1000, 15000, 22000]) expect(s2f(f2s(f))).toBeCloseTo(f, 6);
	});
	it('px : 0 à 100 %, borné', () => {
		expect(px(0.1)).toBe(0);
		expect(px(300000)).toBeCloseTo(100);
		expect(px(1e9)).toBe(100);
		expect(px(1)).toBeCloseTo(100 / Math.log10(3e6), 9); // 1 décade sur 6,48
	});
	it('dbx : 0 à 130 dB(A) sur 0 à 100 %, borné', () => {
		expect(dbx(0)).toBe(0);
		expect(dbx(65)).toBe(50);
		expect(dbx(200)).toBe(100);
		expect(dbx(-5)).toBe(0);
	});
	it('base de temps automatique : environ 2,5 périodes à l’écran', () => {
		expect(autoTimebase(440)).toBe(1); // T = 2,27 ms, cible 0,57 ms/div
		expect(autoTimebase(1000)).toBe(0.5); // cible 0,25 ms/div
		expect(autoTimebase(10)).toBe(50); // dernière valeur de la liste
		expect(autoTimebase(22000)).toBe(0.02); // cible 0,011 ms/div
	});
	it('sensibilité automatique : le signal tient dans 3,5 divisions', () => {
		expect(autoSensitivity(0)).toBe(1);
		expect(autoSensitivity(50)).toBe(0.5); // 1,5 u.a. / 0,5 = 3 div
		expect(autoSensitivity(100)).toBe(1); // 3 u.a. / 1 = 3 div
		expect(VSS).toContain(autoSensitivity(1));
	});
	it('rel : dB relatifs à 100 %, bornés à -60', () => {
		expect(rel(100)).toBe(0);
		expect(rel(50)).toBe(-6);
		expect(rel(0)).toBe(-60);
		expect(rel(0.01)).toBe(-60);
	});
});

describe('roundSliderFrequency', () => {
	it('entier de hertz, 3 chiffres significatifs au plus', () => {
		expect(roundSliderFrequency(443.38)).toBe(443);
		expect(roundSliderFrequency(44.6)).toBe(45);
		expect(roundSliderFrequency(1253.7)).toBe(1250);
		expect(roundSliderFrequency(3468)).toBe(3470);
		expect(roundSliderFrequency(12548)).toBe(12500);
	});
	it('reste dans la plage du générateur', () => {
		expect(roundSliderFrequency(9.7)).toBe(FMIN);
		expect(roundSliderFrequency(21980)).toBe(FMAX);
		expect(roundSliderFrequency(s2f(1000))).toBe(FMAX);
	});
	it('fréquence invalide : erreur explicite', () => {
		expect(() => roundSliderFrequency(0)).toThrow(RangeError);
		expect(() => roundSliderFrequency(NaN)).toThrow(RangeError);
	});
});
