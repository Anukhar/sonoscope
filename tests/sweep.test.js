import { describe, expect, it, vi } from 'vitest';
import { createSweep } from '../src/activities/sweep.js';

function setup(overrides = {}) {
	const st = { sweep: null, playing: true, wave: 'square', exam: false };
	const audio = {
		hasOscillator: () => true,
		rampFrequency: vi.fn(() => 5),
		holdFrequency: vi.fn(),
		now: () => 5
	};
	const env = {
		st,
		audio,
		start: vi.fn(),
		stop: vi.fn(),
		setF: vi.fn(),
		setExam: vi.fn(),
		endAny: vi.fn(),
		...overrides
	};
	const cfg = { owner: 'a', low: 20, high: 20000, seconds: 10, onTimeout: vi.fn() };
	return { st, audio, env, cfg, sweep: createSweep(env, cfg) };
}

describe('createSweep', () => {
	it('refuse une borne ou une durée invalide', () => {
		const { env, cfg } = setup();
		expect(() => createSweep(env, { ...cfg, low: 0 })).toThrow(RangeError);
		expect(() => createSweep(env, { ...cfg, seconds: -1 })).toThrow(RangeError);
	});

	it('refuse un sens inconnu', async () => {
		const { sweep } = setup();
		await expect(sweep.begin('left')).rejects.toThrow(RangeError);
	});

	it('begin up : rampe grave → aigu, sinus, propriétaire enregistré', async () => {
		const { st, audio, env, sweep } = setup();
		vi.stubGlobal('requestAnimationFrame', vi.fn());
		expect(await sweep.begin('up')).toBe(true);
		expect(env.endAny).toHaveBeenCalled();
		expect(audio.rampFrequency).toHaveBeenCalledWith(20, 20000, 10);
		expect(st.wave).toBe('sine');
		expect(st.sweep).toMatchObject({ owner: 'a', dir: 'up', from: 20, to: 20000, dur: 10 });
		expect(sweep.mine()).toBe(true);
		expect(sweep.foreign()).toBe(false);
	});

	it('begin down : rampe aigu → grave', async () => {
		const { audio, sweep } = setup();
		vi.stubGlobal('requestAnimationFrame', vi.fn());
		await sweep.begin('down');
		expect(audio.rampFrequency).toHaveBeenCalledWith(20000, 20, 10);
	});

	it('begin renvoie faux sans oscillateur et ne crée pas de balayage', async () => {
		const { st, audio, sweep } = setup();
		audio.hasOscillator = () => false;
		expect(await sweep.begin('up')).toBe(false);
		expect(st.sweep).toBeNull();
	});

	it('release rend le balayage et fige la fréquence', async () => {
		const { st, audio, sweep } = setup();
		vi.stubGlobal('requestAnimationFrame', vi.fn());
		await sweep.begin('up');
		expect(sweep.release()).toMatchObject({ owner: 'a' });
		expect(st.sweep).toBeNull();
		expect(audio.holdFrequency).toHaveBeenCalled();
	});

	it("foreign : un balayage d'une autre activité n'est pas le sien", () => {
		const { st, sweep } = setup();
		st.sweep = { owner: 'b' };
		expect(sweep.foreign()).toBe(true);
		expect(sweep.mine()).toBe(false);
	});

	it('onTimeout et stop à la fin de la rampe', async () => {
		const { env, cfg, audio, sweep } = setup();
		const raf = vi.fn();
		vi.stubGlobal('requestAnimationFrame', raf);
		await sweep.begin('up');
		audio.now = () => 15; // t0 = 5, durée 10 : k = 1
		raf.mock.calls[0][0]();
		expect(cfg.onTimeout).toHaveBeenCalled();
		expect(env.stop).toHaveBeenCalled();
	});
});
