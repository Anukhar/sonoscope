import { describe, expect, it } from 'vitest';
import { parseCal, parseToggles } from '../src/lib/stored.js';

describe('parseCal', () => {
	it('accepte un étalonnage valide, avec ou sans valeur lue', () => {
		const cal = { sine: { L: 64, ok: true }, pink: { L: 55, m: 72, ok: true } };
		expect(parseCal(cal)).toEqual(cal);
	});
	it('ne garde pas de prototype ni de clé étrangère', () => {
		expect(() => parseCal(JSON.parse('{"sine":{"L":70,"ok":false},"__proto__":{"x":1}}'))).toThrow(
			RangeError
		);
		expect(() => parseCal({ sine: { L: 70, ok: false, html: '<img>' } })).toThrow(RangeError);
	});
	it('erreur pour un type, une borne ou une entrée manquante', () => {
		expect(() => parseCal([])).toThrow(TypeError);
		expect(() => parseCal({ pink: { L: 55, ok: true } })).toThrow(RangeError);
		expect(() => parseCal({ sine: { L: '70', ok: true } })).toThrow(RangeError);
		expect(() => parseCal({ sine: { L: 70, ok: 'oui' } })).toThrow(TypeError);
		expect(() => parseCal({ sine: { L: 70, m: 999, ok: true } })).toThrow(RangeError);
		expect(() => parseCal({ sine: { L: 70, ok: true }, rouge: { L: 1, ok: true } })).toThrow(
			RangeError
		);
	});
});

describe('parseToggles', () => {
	const keys = ['cNat', 'cTec'];
	it('accepte des booléens pour les cases connues', () => {
		expect(parseToggles({ cNat: true }, keys)).toEqual({ cNat: true });
	});
	it('erreur pour une case inconnue ou une valeur non booléenne', () => {
		expect(() => parseToggles({ cZzz: true }, keys)).toThrow(RangeError);
		expect(() => parseToggles({ cNat: 1 }, keys)).toThrow(TypeError);
		expect(() => parseToggles(null, keys)).toThrow(TypeError);
	});
});
