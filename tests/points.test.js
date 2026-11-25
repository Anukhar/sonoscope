import { describe, expect, it } from 'vitest';
import {
	MAXPT,
	addPoint,
	clearPoints,
	deletePoint,
	msVal,
	nearestPoint,
	nextName,
	pointName,
	timeAtX
} from '../src/lib/points.js';

const fresh = () => ({ cur: [], nm: [] });

describe('noms des points', () => {
	it('première lettre libre', () => {
		expect(nextName([])).toBe('A');
		expect(nextName(['A', 'B'])).toBe('C');
		expect(nextName(['B', 'C'])).toBe('A');
	});
	it('« ? » quand les 26 lettres sont prises', () => {
		const all = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
		expect(nextName(all)).toBe('?');
	});
	it('pointName : nom saisi, sinon lettre selon la position', () => {
		expect(pointName({ nm: ['Z', ''] }, 0)).toBe('Z');
		expect(pointName({ nm: ['Z', ''] }, 1)).toBe('B');
		expect(pointName({ nm: [] }, 2)).toBe('C');
	});
});

describe('ajout et suppression', () => {
	it('ajoute jusqu’à 4 points, nommés A à D', () => {
		const st = fresh();
		for (let i = 0; i < MAXPT; i++) expect(addPoint(st, i)).toBe(true);
		expect(st.nm).toEqual(['A', 'B', 'C', 'D']);
		expect(addPoint(st, 9)).toBe(false);
		expect(st.cur).toHaveLength(MAXPT);
	});
	it('un point supprimé libère sa lettre', () => {
		const st = fresh();
		addPoint(st, 1);
		addPoint(st, 2);
		deletePoint(st, 0);
		expect(st).toEqual({ cur: [2], nm: ['B'] });
		addPoint(st, 3);
		expect(st.nm).toEqual(['B', 'A']);
	});
	it('clearPoints vide les deux listes', () => {
		const st = fresh();
		addPoint(st, 1);
		clearPoints(st);
		expect(st).toEqual({ cur: [], nm: [] });
	});
	it('erreurs explicites : temps invalide, indice hors limites', () => {
		const st = fresh();
		expect(() => addPoint(st, NaN)).toThrow(TypeError);
		expect(() => addPoint(st, undefined)).toThrow(/temps invalide/);
		addPoint(st, 1);
		expect(() => deletePoint(st, 1)).toThrow(RangeError);
		expect(() => deletePoint(st, -1)).toThrow(/reçu -1/);
		expect(() => deletePoint(st, 0.5)).toThrow(RangeError);
	});
});

describe('géométrie', () => {
	it('timeAtX : proportionnel, borné à l’écran', () => {
		expect(timeAtX(500, 1000, 5)).toBe(2.5);
		expect(timeAtX(-20, 1000, 5)).toBe(0);
		expect(timeAtX(1500, 1000, 5)).toBe(5);
	});
	it('nearestPoint : le plus proche dans la tolérance, sinon -1', () => {
		const times = [1, 2.5, 4]; // écran de 1000 px pour 5 ms : 200, 500, 800 px
		expect(nearestPoint(times, 495, 1000, 5, 10)).toBe(1);
		expect(nearestPoint(times, 350, 1000, 5, 10)).toBe(-1);
		expect(nearestPoint([1, 1.05], 210, 1000, 5, 30)).toBe(1); // 200 px et 210 px
		expect(nearestPoint([], 100, 1000, 5, 10)).toBe(-1);
	});
	it('erreur explicite pour une largeur ou une durée invalide', () => {
		expect(() => timeAtX(1, 0, 5)).toThrow(/largeur/);
		expect(() => nearestPoint([1], 1, 100, 0, 5)).toThrow(/durée/);
	});
	it('msVal : arrondi au µs', () => {
		expect(msVal(1.23456789)).toBe('1.235');
		expect(msVal(2)).toBe('2');
	});
});
