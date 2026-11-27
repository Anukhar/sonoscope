import { describe, expect, it } from 'vitest';
import { LEVELS, levelInfo } from '../src/lib/levels.js';

describe('levelInfo', () => {
	it('un texte par niveau de référence, le Code du travail pour 80, 85 et 87 dB(A)', () => {
		for (const l of LEVELS) expect(levelInfo(l)).toMatch(/\S/);
		for (const l of [80, 85, 87]) expect(levelInfo(l)).toMatch(/Code du travail/);
		expect(levelInfo(60)).toMatch(/conversation/);
	});
	it('erreur pour un niveau inconnu', () => {
		expect(() => levelInfo(70)).toThrow(RangeError);
	});
});
