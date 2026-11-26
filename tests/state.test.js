import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// state.js lit le stockage à l'import : on le réimporte avec un stockage préparé.
async function loadState(saved) {
	const data = new Map(Object.entries(saved));
	vi.stubGlobal('localStorage', {
		getItem: (k) => (data.has(k) ? data.get(k) : null),
		setItem: (k, v) => data.set(k, String(v)),
		removeItem: (k) => data.delete(k)
	});
	vi.resetModules();
	return { mod: await import('../src/state.js'), data };
}

describe('state', () => {
	beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('état initial : 440 Hz, 50 %, sinus, son arrêté', async () => {
		const { mod } = await loadState({});
		expect(mod.st).toMatchObject({ f: 440, a: 50, wave: 'sine', playing: false, cur: [] });
	});
	it('étalonnage par défaut : 70 dB(A) à 1 kHz, non calibré', async () => {
		const { mod } = await loadState({});
		expect(mod.cal).toEqual({ sine: { L: 70, ok: false } });
	});
	it('étalonnage mémorisé : relu au démarrage', async () => {
		const saved = { sine: { L: 64, ok: true } };
		const { mod } = await loadState({ 'gs-cal4': JSON.stringify(saved) });
		expect(mod.cal).toEqual(saved);
	});
	it('étalonnage mémorisé invalide : défaut, avec avertissement', async () => {
		const { mod } = await loadState({ 'gs-cal4': '{"pas":"un étalonnage"}' });
		expect(mod.cal.sine.L).toBe(70);
		const { mod: mod2 } = await loadState({ 'gs-cal4': 'oups' });
		expect(mod2.cal.sine.L).toBe(70);
		expect(console.warn).toHaveBeenCalled();
	});
	it('saveCal : mémorise, sur le même objet', async () => {
		const { mod, data } = await loadState({});
		const ref = mod.cal;
		mod.cal.pink = { L: 55, ok: true };
		mod.saveCal();
		expect(JSON.parse(data.get('gs-cal4')).pink.L).toBe(55);
		expect(mod.cal).toBe(ref);
	});
	it('clearCal : efface un seul type, le son de référence revient au défaut', async () => {
		const { mod, data } = await loadState({});
		mod.cal.sine = { L: 60, m: 72, ok: true };
		mod.cal.pink = { L: 55, m: 65, ok: true };
		mod.clearCal('pink');
		expect(mod.cal.pink).toBeUndefined();
		expect(mod.cal.sine.ok).toBe(true);
		mod.clearCal('sine');
		expect(mod.cal.sine).toEqual({ L: 70, ok: false });
		expect(JSON.parse(data.get('gs-cal4'))).toEqual({ sine: { L: 70, ok: false } });
		expect(() => mod.clearCal('brown')).toThrow(/type calibré attendu/);
	});
});
