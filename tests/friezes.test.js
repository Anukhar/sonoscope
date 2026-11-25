import { describe, expect, it } from 'vitest';
import {
	DB_ZONES,
	DOMAINS,
	RANGES,
	SOURCES,
	bandsGradient,
	exposureMessage,
	litBars
} from '../src/lib/friezes.js';
import { dbx, px } from '../src/lib/scales.js';

describe('données des frises', () => {
	it('chaque plage a une borne basse inférieure à la borne haute, dans la frise', () => {
		for (const [n, a, b] of [...SOURCES, ...RANGES]) {
			expect(a, n).toBeLessThan(b);
			expect(a, n).toBeGreaterThanOrEqual(0.1);
			expect(b, n).toBeLessThanOrEqual(300000);
		}
	});
	it('les domaines se suivent sans trou, de 0,1 Hz à 300 kHz', () => {
		DOMAINS.forEach(([, hi], i) => {
			if (i + 1 < DOMAINS.length) expect(hi).toBe(DOMAINS[i + 1][0]);
		});
		expect(DOMAINS[0][0]).toBe(0.1);
		expect(DOMAINS.at(-1)[1]).toBe(300000);
		expect(DOMAINS[1].slice(0, 2)).toEqual([20, 20000]);
	});
	it('les zones de niveau suivent les seuils 80, 85, 87 dB(A) et vont jusqu’à 130', () => {
		expect(DB_ZONES.map(([a]) => a)).toEqual([0, 80, 85, 87, 120]);
		expect(DB_ZONES.at(-1)[1]).toBe(130);
	});
});

describe('bandsGradient', () => {
	it('bandes franches : chaque couleur de sa borne basse à sa borne haute', () => {
		const g = bandsGradient(
			[
				[0, 50, '', '#111'],
				[50, 100, '', '#222']
			],
			(v) => v
		);
		expect(g).toBe('linear-gradient(90deg,#111 0%,#111 50%,#222 50%,#222 100%)');
	});
	it('la mini-jauge reprend les positions de l’échelle des niveaux', () => {
		const g = bandsGradient(DB_ZONES, dbx);
		expect(g).toContain(`#c9a227 ${dbx(80)}%,#c9a227 ${dbx(85)}%`);
	});
});

describe('litBars', () => {
	const bars = [
		['a', 20, 100],
		['b', 50, 5000]
	];
	it('éclaire les plages qui contiennent la fréquence', () => {
		expect(litBars(bars, 60, { noise: false, hidden: false })).toEqual([true, true]);
		expect(litBars(bars, 10, { noise: false, hidden: false })).toEqual([false, false]);
		expect(litBars(bars, 20, { noise: false, hidden: false })).toEqual([true, false]);
		expect(litBars(bars, 5000, { noise: false, hidden: false })).toEqual([false, true]);
	});
	it('rien pour un bruit ou quand les valeurs sont cachées', () => {
		expect(litBars(bars, 60, { noise: true, hidden: false })).toEqual([false, false]);
		expect(litBars(bars, 60, { noise: false, hidden: true })).toEqual([false, false]);
	});
	it('px place les bornes du spectre humain', () => {
		expect(px(20)).toBeLessThan(px(20000));
	});
});

describe('exposureMessage', () => {
	it('silence et ultrasons', () => {
		expect(exposureMessage(null)).toBe('Silence');
		expect(exposureMessage(undefined)).toMatch(/Ultrason/);
	});
	it('sous 80 dB(A) : sous le seuil', () => {
		expect(exposureMessage(79.9)).toMatch(/Sous 80 dB\(A\)/);
		expect(exposureMessage(30)).toMatch(/seuil de nocivité/);
	});
	it('à partir de 80 dB(A) : durée équivalente à 8 h à 80 dB(A)', () => {
		expect(exposureMessage(80)).toBe('Même dose que 8 h à 80 dB(A) en 8 h');
		expect(exposureMessage(83)).toContain('en 4 h');
		expect(exposureMessage(92)).toContain('en 30 min');
		expect(exposureMessage(110)).toMatch(/ s$/);
	});
	it('erreur explicite pour un niveau invalide', () => {
		expect(() => exposureMessage(NaN)).toThrow(TypeError);
		expect(() => exposureMessage(Infinity)).toThrow(/reçu Infinity/);
	});
});
