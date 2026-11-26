import { describe, expect, it } from 'vitest';
import {
	AUTO_SWEEP,
	MAX_DT,
	PERSISTENCE,
	advancePhase,
	currentSweep,
	screenLayers,
	trailFraction
} from '../src/lib/spot.js';

describe('spot', () => {
	it('le balayage est automatique ou réglé à la main', () => {
		expect(currentSweep({ swAuto: true, sw: 10 })).toBe(AUTO_SWEEP);
		expect(currentSweep({ swAuto: false, sw: 10 })).toBe(10);
	});
	it('la vitesse ne dépend pas du taux de rafraîchissement', () => {
		let a = 0;
		for (let i = 0; i < 60; i++) a = advancePhase(a, 1 / 60, 10);
		let b = 0;
		for (let i = 0; i < 120; i++) b = advancePhase(b, 1 / 120, 10);
		expect(a).toBeCloseTo(0.1, 9);
		expect(b).toBeCloseTo(0.1, 9);
	});
	it('la phase boucle entre 0 et 1', () => {
		expect(advancePhase(0.99, 0.04, 2)).toBeCloseTo(0.01, 9);
	});
	it('un grand pas de temps est plafonné', () => {
		expect(advancePhase(0, 5, 1)).toBeCloseTo(MAX_DT, 9);
	});
	it('la traînée est une fraction de l’écran, au plus tout l’écran', () => {
		expect(trailFraction(2)).toBeCloseTo(PERSISTENCE / 2, 9);
		expect(trailFraction(0.1)).toBe(1);
	});
	it('en Auto, la traînée couvre tout l’écran : on voit l’onde entière', () => {
		expect(trailFraction(AUTO_SWEEP, true)).toBe(1);
		expect(trailFraction(10, true)).toBe(1);
	});
	it('refuse une durée ou un pas invalide', () => {
		expect(() => advancePhase(0, -1, 2)).toThrow(RangeError);
		expect(() => advancePhase(0, 0.01, 0)).toThrow(RangeError);
		expect(() => trailFraction(0)).toThrow(RangeError);
	});
	it('couches affichées : trace entière, spot, ou les deux (trace estompée)', () => {
		const L = (trace, spot, swReal = false) => screenLayers({ trace, spot, swReal });
		expect(L(true, false)).toEqual({ full: true, dim: false, spot: false });
		expect(L(false, true)).toEqual({ full: false, dim: false, spot: true });
		expect(L(true, true)).toEqual({ full: true, dim: true, spot: true });
		expect(L(false, false)).toEqual({ full: false, dim: false, spot: false });
		// vitesse réelle : le spot paraît une trace continue
		expect(L(false, true, true)).toEqual({ full: true, dim: false, spot: false });
		expect(() => screenLayers({ trace: 1, spot: false })).toThrow(/booléens attendus/);
	});
});
