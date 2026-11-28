import { describe, expect, it } from 'vitest';
import {
	AW,
	NOISES,
	exposureHours,
	genNoise,
	ifft,
	isNoise,
	levelDBA,
	rng32
} from '../src/lib/acoustics.js';

describe('pondération A', () => {
	it('vaut environ 0 dB à 1 kHz', () => {
		expect(AW(1000)).toBeCloseTo(0, 1);
	});
	it('atténue fortement les graves et favorise 2-4 kHz (IEC 61672)', () => {
		expect(AW(100)).toBeCloseTo(-19.1, 0);
		expect(AW(10000)).toBeCloseTo(-2.5, 0);
		expect(AW(2000)).toBeGreaterThan(0);
	});
});

describe('rng32', () => {
	it('est reproductible et dans [0, 1[', () => {
		const a = rng32(7),
			b = rng32(7);
		for (let i = 0; i < 100; i++) {
			const v = a();
			expect(v).toBe(b());
			expect(v).toBeGreaterThanOrEqual(0);
			expect(v).toBeLessThan(1);
		}
	});
});

describe('ifft', () => {
	it('refuse une taille qui n’est pas une puissance de 2', () => {
		expect(() => ifft(new Float64Array(6), new Float64Array(6))).toThrow(/puissance de 2/);
	});
	it('reconstruit une sinusoïde à partir d’un seul pic', () => {
		const n = 64,
			re = new Float64Array(n),
			im = new Float64Array(n);
		re[4] = 1;
		re[n - 4] = 1; // spectre symétrique : signal réel 2·cos
		ifft(re, im);
		for (let i = 0; i < n; i++)
			expect(re[i]).toBeCloseTo(2 * Math.cos((2 * Math.PI * 4 * i) / n), 9);
	});
});

describe('genNoise', () => {
	it('refuse un type inconnu', () => {
		expect(() => genNoise('rouge', 1024, 48000, Math.random)).toThrow(/inconnu/);
	});
	it.each(NOISES)('bruit %s : crête normalisée à 1 et reproductible', (type) => {
		const a = genNoise(type, 4096, 48000, rng32(1)),
			b = genNoise(type, 4096, 48000, rng32(1));
		expect(Math.max(...a.data.map(Math.abs))).toBeCloseTo(1, 5);
		expect(a.data).toEqual(b.data);
		expect(a.rmsA).toBeGreaterThan(0);
	});
	it('le bruit brun a plus de graves que le bruit violet (signal plus lisse)', () => {
		const roughness = (d) => d.slice(1).reduce((t, v, i) => t + Math.abs(v - d[i]), 0);
		const brown = genNoise('brown', 4096, 48000, rng32(3)).data;
		const violet = genNoise('violet', 4096, 48000, rng32(3)).data;
		expect(roughness(brown)).toBeLessThan(roughness(violet));
	});
});

describe('isNoise', () => {
	it('distingue bruits et sons', () => {
		expect(isNoise('pink')).toBe(true);
		expect(isNoise('sine')).toBe(false);
	});
});

describe('levelDBA', () => {
	const cal = { sine: { L: 70, ok: false } };
	const noiseA = { white: 3, pink: -2 };
	it('silence si l’amplitude est nulle', () => {
		expect(levelDBA({ wave: 'sine', a: 0, f: 1000 }, cal, noiseA)).toBeNull();
	});
	it('1 kHz à 100 % = niveau d’étalonnage', () => {
		expect(levelDBA({ wave: 'sine', a: 100, f: 1000 }, cal, noiseA)).toBeCloseTo(70, 1);
	});
	it('-6 dB quand l’amplitude est divisée par 2', () => {
		const L = levelDBA({ wave: 'sine', a: 50, f: 1000 }, cal, noiseA);
		expect(L).toBeCloseTo(70 - 6.02, 1);
	});
	it('pas de valeur au-delà de 20 kHz (ultrasons)', () => {
		expect(levelDBA({ wave: 'sine', a: 100, f: 22000 }, cal, noiseA)).toBeUndefined();
	});
	it('bruit non calibré : étalonnage du son + écart A du bruit', () => {
		expect(levelDBA({ wave: 'white', a: 100, f: 440 }, cal, noiseA)).toBeCloseTo(73, 5);
	});
	it('bruit calibré : sa propre valeur', () => {
		const c = { ...cal, pink: { L: 60, ok: true } };
		expect(levelDBA({ wave: 'pink', a: 100, f: 440 }, c, noiseA)).toBeCloseTo(60, 5);
	});
});

describe('règle des 3 dB', () => {
	it('8 h à 80 dB(A), divisé par 2 tous les 3 dB', () => {
		expect(exposureHours(80)).toBe(8);
		expect(exposureHours(83)).toBeCloseTo(4, 9);
		expect(exposureHours(86)).toBeCloseTo(2, 9);
		expect(exposureHours(101)).toBeCloseTo(8 / 128, 9);
	});
});
