import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAudio } from '../src/audio.js';

// Faux AudioContext : enregistre les appels pour vérifier le comportement du moteur.
function fakeAudio({ sampleRate = 48000, state = 'running' } = {}) {
	const calls = [];
	const param = (name) => ({
		value: 0,
		setTargetAtTime: (...a) => calls.push([name, 'target', ...a]),
		setValueAtTime: (...a) => calls.push([name, 'set', ...a]),
		exponentialRampToValueAtTime: (...a) => calls.push([name, 'ramp', ...a]),
		cancelScheduledValues: (...a) => calls.push([name, 'cancel', ...a])
	});
	class Ctx {
		constructor() {
			this.sampleRate = sampleRate;
			this.currentTime = 1;
			this.state = state;
			this.destination = {};
		}
		resume() {
			this.state = 'running';
			calls.push(['ctx', 'resume']);
			return Promise.resolve();
		}
		createGain() {
			const g = { gain: param('gain'), connect: (d) => d };
			return g;
		}
		createOscillator() {
			const o = {
				type: '',
				frequency: param('freq'),
				connect: (g) => g,
				start: () => calls.push(['osc', 'start']),
				stop: (t) => calls.push(['osc', 'stop', t])
			};
			calls.osc = o;
			return o;
		}
		createBuffer(ch, n, sr) {
			return { n, sr, copyToChannel: () => calls.push(['buffer', 'copy']) };
		}
		createBufferSource() {
			return {
				connect: (g) => g,
				start: () => calls.push(['noise', 'start']),
				stop: (t) => calls.push(['noise', 'stop', t])
			};
		}
	}
	vi.stubGlobal('window', { AudioContext: Ctx });
	return calls;
}

const state = (over = {}) => ({ f: 440, a: 50, wave: 'sine', playing: false, ...over });
const last = (calls, name, kind) =>
	[...calls].reverse().find((c) => c[0] === name && c[1] === kind);

describe('audio', () => {
	let calls;
	beforeEach(() => (calls = fakeAudio()));
	afterEach(() => vi.unstubAllGlobals());

	it('démarre un oscillateur à la fréquence et au gain de l’état', async () => {
		const st = state();
		const audio = createAudio(st);
		await audio.start();
		expect(calls).toContainEqual(['osc', 'start']);
		expect(last(calls, 'gain', 'target')[2]).toBeCloseTo(0.125); // 0,25 × 50 %
		expect(audio.hasOscillator()).toBe(true);
	});
	it('reprend un contexte suspendu', async () => {
		calls = fakeAudio({ state: 'suspended' });
		await createAudio(state()).start();
		expect(calls).toContainEqual(['ctx', 'resume']);
	});
	it('un bruit joue en boucle, sans oscillateur réglable', async () => {
		const st = state({ wave: 'white' });
		const audio = createAudio(st);
		await audio.start();
		expect(calls).toContainEqual(['noise', 'start']);
		expect(audio.hasOscillator()).toBe(false);
		audio.applyFrequency();
		expect(last(calls, 'freq', 'target')).toBeUndefined();
	});
	it('stop : fondu du gain puis arrêt à +0,15 s, et plus d’oscillateur', async () => {
		const audio = createAudio(state());
		await audio.start();
		audio.stop();
		expect(last(calls, 'gain', 'target')[2]).toBe(0);
		expect(last(calls, 'osc', 'stop')[2]).toBeCloseTo(1.15);
		expect(audio.hasOscillator()).toBe(false);
		expect(() => audio.stop()).not.toThrow();
	});
	it('applyLevel : sans effet tant que le son ne joue pas', async () => {
		const st = state();
		const audio = createAudio(st);
		await audio.start();
		st.a = 100;
		audio.applyLevel();
		expect(last(calls, 'gain', 'target')[2]).toBeCloseTo(0.125); // st.playing est faux : inchangé
	});
	it('applyLevel : appliqué quand st.playing est vrai', async () => {
		const st = state();
		const audio = createAudio(st);
		await audio.start();
		st.playing = true;
		st.a = 100;
		audio.applyLevel();
		expect(last(calls, 'gain', 'target')[2]).toBe(0.25);
	});
	it('silence au-delà de la moitié de la fréquence d’échantillonnage', async () => {
		const st = state({ f: 22000 });
		calls = fakeAudio({ sampleRate: 44100 }); // 22 050 Hz : 22 000 passe
		const audio = createAudio(st);
		await audio.start();
		st.f = 22100;
		audio.applyFrequency();
		expect(last(calls, 'gain', 'target')[2]).toBe(0);
	});
	it('applyWave : change la forme de l’oscillateur', async () => {
		const st = state();
		const audio = createAudio(st);
		await audio.start();
		st.wave = 'square';
		audio.applyWave();
		expect(calls.osc.type).toBe('square');
	});
	it('rampFrequency : balayage exponentiel et instant de départ', async () => {
		const audio = createAudio(state());
		await audio.start();
		const t0 = audio.rampFrequency(8000, 20000, 30);
		expect(t0).toBe(1);
		expect(last(calls, 'freq', 'set').slice(2)).toEqual([8000, 1]);
		expect(last(calls, 'freq', 'ramp').slice(2)).toEqual([20000, 31]);
	});
	it('rampFrequency sans oscillateur : erreur explicite', () => {
		expect(() => createAudio(state()).rampFrequency(1, 2, 3)).toThrow(/aucun oscillateur/);
	});
	it('holdFrequency : fige sur st.f', async () => {
		const st = state({ f: 12000 });
		const audio = createAudio(st);
		await audio.start();
		audio.holdFrequency();
		expect(last(calls, 'freq', 'set').slice(2)).toEqual([12000, 1]);
	});
	it('now : null avant le premier démarrage, instant du contexte ensuite', async () => {
		const audio = createAudio(state());
		expect(audio.now()).toBeNull();
		await audio.start();
		expect(audio.now()).toBe(1);
	});
	it('audio indisponible : start lève une erreur', async () => {
		vi.stubGlobal('window', {});
		await expect(createAudio(state()).start()).rejects.toThrow();
	});
});
