import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readJSON, readText, remove, writeJSON, writeText } from '../src/storage.js';

function fakeStorage() {
	const data = new Map();
	return {
		getItem: (k) => (data.has(k) ? data.get(k) : null),
		setItem: (k, v) => data.set(k, String(v)),
		removeItem: (k) => data.delete(k)
	};
}

describe('storage', () => {
	beforeEach(() => {
		vi.stubGlobal('localStorage', fakeStorage());
		vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('écrit, lit et supprime un texte', () => {
		writeText('k', 'v');
		expect(readText('k')).toBe('v');
		remove('k');
		expect(readText('k')).toBeNull();
	});
	it('écrit et lit un JSON', () => {
		writeJSON('j', { a: [1, 2] });
		expect(readJSON('j')).toEqual({ a: [1, 2] });
	});
	it('clé absente : null, sans avertissement', () => {
		expect(readJSON('absent')).toBeNull();
		expect(console.warn).not.toHaveBeenCalled();
	});
	it('JSON illisible : avertissement explicite puis null', () => {
		writeText('bad', '{pas du json');
		expect(readJSON('bad')).toBeNull();
		expect(console.warn).toHaveBeenCalledWith(
			expect.stringContaining('« bad »'),
			expect.anything()
		);
	});
	it('stockage indisponible : avertissement explicite, pas d’exception', () => {
		vi.stubGlobal('localStorage', {
			getItem: () => {
				throw new Error('SecurityError');
			},
			setItem: () => {
				throw new Error('SecurityError');
			},
			removeItem: () => {
				throw new Error('SecurityError');
			}
		});
		expect(readText('k')).toBeNull();
		expect(writeText('k', 'v')).toBeNull();
		expect(remove('k')).toBeNull();
		expect(console.warn).toHaveBeenCalledTimes(3);
	});
});
