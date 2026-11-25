import { describe, expect, it } from 'vitest';
import { frequencyFeedback, periodsHint, solutionText } from '../src/lib/measure.js';
import { mysteryFrequency, mysteryLevel, pick, quizFrequency } from '../src/lib/random.js';

describe('frequencyFeedback', () => {
	const opt = { noise: false };
	it('bruit : pas de fréquence unique', () => {
		expect(frequencyFeedback(440, 440, { noise: true }).text).toMatch(/Un bruit/);
		expect(frequencyFeedback(440, 440, { noise: true }).kind).toBe('warn');
	});
	it('réponse vide, nulle, négative ou illisible : demande de saisir', () => {
		for (const v of [0, NaN, -5, undefined]) {
			expect(frequencyFeedback(v, 440, opt)).toEqual({
				kind: 'warn',
				text: "Saisis d'abord ta fréquence en hertz."
			});
		}
	});
	it('juste, presque, pas encore', () => {
		expect(frequencyFeedback(445, 440, opt)).toMatchObject({ kind: 'ok' });
		expect(frequencyFeedback(445, 440, opt).text).toMatch(/à 1,1 %/);
		expect(frequencyFeedback(480, 440, opt)).toMatchObject({ kind: 'ko' });
		expect(frequencyFeedback(480, 440, opt).text).toMatch(/Presque/);
		expect(frequencyFeedback(2, 440, opt).text).toMatch(/Pas encore/);
	});
});

describe('periodsHint', () => {
	it('mesurer plusieurs périodes quand l’écran en montre au moins 2, jusqu’à 5', () => {
		const T = 2.2727; // 440 Hz
		expect(periodsHint(T, 1)).toMatch(/mesure 4 périodes/); // 10 ms / 2,27 = 4
		expect(periodsHint(T, 5)).toMatch(/mesure 5 périodes/); // plafonné à 5
	});
	it('vide si l’écran montre moins de 2 périodes', () => {
		expect(periodsHint(8, 1)).toBe('');
	});
});

describe('solutionText', () => {
	it('bruit : pas de période', () => {
		expect(solutionText(440, 1, { noise: true, cap: false })).toMatch(/pas de période/);
	});
	it('T = 1/f, avec le rappel ms -> s en CAP seulement', () => {
		const bp = solutionText(440, 1, { noise: false, cap: false });
		expect(bp).toContain('f = 1 ÷ T = 440 Hz');
		expect(bp).not.toContain('Rappel');
		expect(solutionText(440, 1, { noise: false, cap: true })).toContain('1 ms = 0,001 s');
	});
	it('erreur explicite pour une fréquence invalide', () => {
		expect(() => solutionText(0, 1, { noise: false, cap: false })).toThrow(RangeError);
		expect(() => solutionText(NaN, 1, { noise: false, cap: false })).toThrow(/reçu NaN/);
	});
});

describe('tirages', () => {
	it('pick : un élément de la liste, selon rnd', () => {
		expect(pick(['a', 'b', 'c'], () => 0)).toBe('a');
		expect(pick(['a', 'b', 'c'], () => 0.99)).toBe('c');
		expect(() => pick([])).toThrow(TypeError);
		expect(() => pick(undefined)).toThrow(/liste non vide/);
	});
	it('fréquence mystère : de 100 Hz à 8 kHz, multiple de 10', () => {
		expect(mysteryFrequency(() => 0)).toBe(100);
		expect(mysteryFrequency(() => 0.999999)).toBeLessThanOrEqual(8000);
		for (let i = 0; i < 200; i++) {
			const f = mysteryFrequency();
			expect(f % 10).toBe(0);
			expect(f).toBeGreaterThanOrEqual(100);
			expect(f).toBeLessThanOrEqual(8000);
		}
	});
	it('niveau mystère : de 30 à 90 %', () => {
		expect(mysteryLevel(() => 0)).toBe(30);
		expect(mysteryLevel(() => 0.999)).toBe(90);
	});
	it('fréquence de « Son ou bruit ? » : de 150 Hz à 3 kHz, multiple de 10', () => {
		expect(quizFrequency(() => 0)).toBe(150);
		for (let i = 0; i < 200; i++) {
			const f = quizFrequency();
			expect(f % 10).toBe(0);
			expect(f).toBeGreaterThanOrEqual(150);
			expect(f).toBeLessThanOrEqual(3000);
		}
	});
});
