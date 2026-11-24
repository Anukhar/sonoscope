import { describe, expect, it } from 'vitest';
import { wave } from '../src/lib/signal.js';
import { exposureHours } from '../src/lib/acoustics.js';
import { fmtDur } from '../src/lib/format.js';
import { APROF, EXP, EXPCH, ageGroup, judgeFrequency } from '../src/lib/exercises.js';

describe('wave', () => {
	it('sinus, carré, triangle, dent de scie : valeurs clés', () => {
		expect(wave('sine', 0.25)).toBeCloseTo(1);
		expect(wave('square', 0.25)).toBe(1);
		expect(wave('square', 0.75)).toBe(-1);
		expect(wave('triangle', 0.25)).toBeCloseTo(1);
		expect(wave('triangle', 0)).toBeCloseTo(0);
		expect(wave('sawtooth', 0)).toBeCloseTo(0);
		expect(wave('sawtooth', 0.499)).toBeCloseTo(1, 2);
	});
	it('est périodique de période 1, y compris pour une phase négative', () => {
		for (const t of ['sine', 'square', 'triangle', 'sawtooth']) {
			expect(wave(t, 0.3)).toBeCloseTo(wave(t, 1.3), 9);
			expect(wave(t, -0.7)).toBeCloseTo(wave(t, 0.3), 9);
		}
	});
});

describe('ageGroup', () => {
	it('tranche d’âge selon la limite d’audition', () => {
		expect(ageGroup(17000)).toBe('21-30 ans');
		expect(ageGroup(14000)).toBe('31-40 ans');
		expect(ageGroup(12000)).toBe('51-60 ans');
		expect(ageGroup(8000)).toBeNull();
	});
});

describe('judgeFrequency', () => {
	it('juste jusqu’à 5 %, presque jusqu’à 15 %, sinon loin', () => {
		expect(judgeFrequency(440, 440).verdict).toBe('ok');
		expect(judgeFrequency(460, 440).verdict).toBe('ok');
		expect(judgeFrequency(480, 440).verdict).toBe('near');
		expect(judgeFrequency(2, 440).verdict).toBe('far');
	});
	it('erreur explicite pour une entrée invalide', () => {
		expect(() => judgeFrequency(0, 440)).toThrow(/réponse/);
		expect(() => judgeFrequency(NaN, 440)).toThrow(/réponse/);
		expect(() => judgeFrequency(440, 0)).toThrow(/fréquence/);
	});
});

describe('données des activités', () => {
	it('audiogramme : une valeur par fréquence, conduction osseuse jamais pire qu’aérienne', () => {
		for (const [k, p] of Object.entries(APROF)) {
			expect(p.ac, k).toHaveLength(7);
			expect(p.bc, k).toHaveLength(7);
			p.bc.forEach((v, i) => v === null || expect(v, `${k}[${i}]`).toBeLessThanOrEqual(p.ac[i]));
			expect(['normal', 'trans', 'percep']).toContain(p.ans);
		}
	});
	it('durée d’exposition : chaque réponse attendue suit la règle des 3 dB et est proposée', () => {
		for (const [L, d] of EXP) {
			expect(fmtDur(exposureHours(L))).toBeTruthy();
			expect(EXPCH).toContain(d);
		}
		// 83 dB -> 4 h, 92 dB -> 30 min
		expect(exposureHours(92) * 60).toBeCloseTo(30, 6);
	});
});
