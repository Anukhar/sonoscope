import { describe, expect, it } from 'vitest';
import { audiogramSize, audiogramSvg, randomAudiogram } from '../src/lib/audiogram.js';
import {
	APROF,
	audiogramFeedback,
	exposureFeedback,
	soundOrNoiseFeedback
} from '../src/lib/exercises.js';
import { KINDS, NDESC, VLAB, kindOf } from '../src/lib/waves.js';
import { pickDifferent } from '../src/lib/random.js';

// Générateur reproductible simple.
const seq = (...v) => {
	let i = 0;
	return () => v[i++ % v.length];
};

describe('randomAudiogram', () => {
	it.each(Object.keys(APROF))('profil %s : seuils proches du modèle, osseux ≤ aérien', (key) => {
		for (let n = 0; n < 200; n++) {
			const { ac, bc } = randomAudiogram(key);
			expect(ac).toHaveLength(7);
			expect(bc).toHaveLength(7);
			ac.forEach((v, i) => {
				expect(v).toBeGreaterThanOrEqual(-5);
				expect(Math.abs(v - APROF[key].ac[i])).toBeLessThanOrEqual(5);
			});
			bc.forEach((v, i) => {
				if (APROF[key].bc[i] === null) expect(v).toBeNull();
				else expect(v).toBeLessThanOrEqual(ac[i]);
			});
		}
	});
	it('rnd = 0,5 : aucun décalage (round(0) = 0)', () => {
		const { ac } = randomAudiogram('normal', () => 0.5);
		expect(ac).toEqual(APROF.normal.ac);
	});
	it('erreur explicite pour un profil inconnu', () => {
		expect(() => randomAudiogram('inconnu')).toThrow(/profil inconnu « inconnu »/);
	});
});

describe('audiogramSvg', () => {
	const p = { ac: APROF.normal.ac, bc: APROF.normal.bc };
	it('un SVG avec les deux courbes et les fréquences en abscisse', () => {
		const svg = audiogramSvg(p, 800, 500);
		expect(svg.startsWith('<svg viewBox="0 0 800 500"')).toBe(true);
		expect(svg).toContain('conduction aérienne');
		expect(svg).toContain('conduction osseuse');
		expect(svg).toContain('>125<');
		expect(svg).toContain('>1 k<');
		expect((svg.match(/<polyline/g) || []).length).toBe(2);
	});
	it('les points absents de la conduction osseuse (null) ne sont pas dessinés', () => {
		const svg = audiogramSvg(p, 800, 500);
		const bone = svg.split('<polyline')[2];
		expect((bone.match(/,/g) || []).length).toBe(5 + 0); // 5 points valides : « x,y » chacun
	});
	it('erreur explicite si le nombre de seuils est faux', () => {
		expect(() => audiogramSvg({ ac: [1], bc: [1] }, 800, 500)).toThrow(RangeError);
	});
	it('audiogramSize : tailles minimales et repli avant mesure', () => {
		expect(audiogramSize(0, 0)).toEqual({ W: 1000, H: 640 });
		expect(audiogramSize(300, 200)).toEqual({ W: 600, H: 420 });
		expect(audiogramSize(1200.4, 700.6)).toEqual({ W: 1200, H: 701 });
	});
});

describe('textes de correction', () => {
	it('audiogramFeedback : juste, faux, œil', () => {
		expect(audiogramFeedback('trans', true)).toMatch(
			/^Juste ! C'était une surdité de transmission : /
		);
		expect(audiogramFeedback('trans', false)).toMatch(/^Non\. C'était/);
		expect(audiogramFeedback('bruit', null)).toMatch(
			/^Réponse : c'était une surdité de perception due au bruit/
		);
		expect(() => audiogramFeedback('x', true)).toThrow(RangeError);
	});
	it('exposureFeedback : étapes de la règle des 3 dB', () => {
		expect(exposureFeedback([92, '30 min'], true)).toBe(
			"Juste ! 92 dB(A), c'est 80 + 4 × 3 dB : on divise 8 h par 2, 4 fois → 30 min."
		);
		expect(exposureFeedback([83, '4 h'], false)).toMatch(/^Non\. 83 dB\(A\)/);
		expect(exposureFeedback([83, '4 h'], null)).toMatch(/^Réponse : 83 dB\(A\)/);
	});
	it('soundOrNoiseFeedback : trois familles', () => {
		const pur = soundOrNoiseFeedback('pur', '', 440, true);
		expect(pur.text).toMatch(/^Juste ! C'était un son pur : une seule fréquence/);
		expect(pur.freq).toBe('Fréquence : 440 Hz.');
		const cx = soundOrNoiseFeedback('complexe', 'carré', 1000, false);
		expect(cx.text).toContain('un son complexe (carré)');
		expect(cx.freq).toBe('Fréquence : 1 kHz.');
		const bruit = soundOrNoiseFeedback('bruit', 'rose', 440, null);
		expect(bruit.text).toMatch(/^Réponse : c'était un bruit rose/);
		expect(bruit.freq).toBe('Fréquence : aucune fréquence unique.');
		expect(bruit.note).toMatch(/PSE/);
		expect(() => soundOrNoiseFeedback('?', '', 1, true)).toThrow(/réponse inconnue/);
	});
});

describe('signaux', () => {
	it('kindOf : famille de chaque signal, erreur sinon', () => {
		expect(kindOf('sine')).toBe('pur');
		expect(kindOf('square')).toBe('complexe');
		expect(kindOf('pink')).toBe('bruit');
		expect(() => kindOf('xyz')).toThrow(/signal inconnu « xyz »/);
	});
	it('chaque signal (hors sinus) a un nom ; chaque bruit a une description', () => {
		for (const w of [...KINDS.complexe, ...KINDS.bruit]) expect(VLAB[w], w).toBeTruthy();
		for (const w of KINDS.bruit) expect(NDESC[w], w).toBeTruthy();
	});
});

describe('pickDifferent', () => {
	it('ne répète pas le précédent', () => {
		expect(pickDifferent(['a', 'b'], 'a', seq(0, 0.9))).toBe('b');
	});
	it('sans précédent, tire normalement', () => {
		expect(pickDifferent(['a', 'b'], null, () => 0)).toBe('a');
	});
	it('une liste d’un seul élément le retourne toujours', () => {
		expect(pickDifferent(['a'], 'a')).toBe('a');
	});
	it('comparateur personnalisé', () => {
		const list = [
			[1, 'x'],
			[2, 'y']
		];
		expect(pickDifferent(list, [1, 'zzz'], seq(0, 0.9), (a, b) => a[0] === b[0])).toEqual([2, 'y']);
	});
});
