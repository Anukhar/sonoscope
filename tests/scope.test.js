import { describe, expect, it } from 'vitest';
import { renderScope } from '../src/scope.js';
import { signalAt } from '../src/lib/signal.js';

// Contexte 2D factice : enregistre les textes dessinés et le nombre de tracés.
function fakeContext() {
	const log = { texts: [], strokes: 0, lines: 0, dashes: [] };
	const g = {
		save() {},
		restore() {},
		beginPath() {},
		moveTo() {},
		lineTo() {
			log.lines++;
		},
		arc() {},
		fill() {},
		stroke() {
			log.strokes++;
		},
		fillRect() {},
		rect() {},
		measureText: (t) => ({ width: t.length * 8 }),
		fillText: (t) => log.texts.push(t),
		setLineDash: (d) => log.dashes.push(d)
	};
	return { g, log };
}

const colors = {
	grid: '#111',
	axis: '#222',
	refs: ['#331', '#332', '#333'],
	trace: '#444',
	cur: '#555'
};
const noise = { tables: { white: new Float32Array([0.5, -0.5, 1, -1]) }, sr: 48000 };
const base = () => ({
	W: 1000,
	H: 640,
	st: {
		f: 440,
		a: 100,
		wave: 'sine',
		playing: false,
		trace: true,
		spot: false,
		refs: [],
		cur: [],
		nm: []
	},
	tb: 1,
	vs: 1,
	colors,
	noise
});

describe('signalAt', () => {
	it('sinus : 3 u.a. à 100 %, proportionnel à l’intensité', () => {
		const s = { wave: 'sine', f: 250, a: 100 };
		expect(signalAt(s, 1, noise)).toBeCloseTo(3); // quart de période de 4 ms
		expect(signalAt({ ...s, a: 50 }, 1, noise)).toBeCloseTo(1.5);
	});
	it('bruit : lit la table en boucle', () => {
		const s = { wave: 'white', f: 440, a: 100 };
		expect(signalAt(s, 0, noise)).toBeCloseTo(1.5); // 3 × 0,5
		// 2 échantillons de 48 kHz = 0,0417 ms -> indice 2
		expect(signalAt(s, (2 / 48000) * 1000, noise)).toBeCloseTo(3);
	});
});

describe('renderScope', () => {
	it('dessine les noms des axes', () => {
		const { g, log } = fakeContext();
		renderScope(g, { ...base(), g });
		expect(log.texts).toContain('t (ms)');
		expect(log.texts).toContain('u (u.a.)');
		expect(log.texts.some((t) => t.startsWith('Trop de périodes'))).toBe(false);
	});
	it('trop de périodes à l’écran : message, sans tracer la courbe', () => {
		const { g, log } = fakeContext();
		const p = base();
		p.st.f = 20000;
		p.tb = 50;
		renderScope(g, p);
		expect(log.texts.some((t) => t.startsWith('Trop de périodes'))).toBe(true);
	});
	it('un bruit n’est jamais « trop de périodes »', () => {
		const { g, log } = fakeContext();
		const p = base();
		p.st.wave = 'white';
		p.st.f = 20000;
		p.tb = 50;
		renderScope(g, p);
		expect(log.texts.some((t) => t.startsWith('Trop de périodes'))).toBe(false);
	});
	it('trace mémorisée : tracé en pointillé, en plus de la trace principale', () => {
		const a = fakeContext();
		renderScope(a.g, base());
		const b = fakeContext();
		const p = base();
		p.st.refs = [{ f: 880, a: 50, wave: 'sine', color: 0, slot: 0 }];
		renderScope(b.g, p);
		expect(b.log.lines).toBeGreaterThan(a.log.lines);
		expect(b.log.dashes).toContainEqual([8, 6]);
	});
	it('points de mesure : étiquette A(t ; u) en notation française', () => {
		const { g, log } = fakeContext();
		const p = base();
		p.st.f = 250;
		p.st.cur = [1, 2];
		p.st.nm = ['A', 'Z'];
		renderScope(g, p);
		expect(log.texts).toContain('A(1 ; 3)');
		expect(log.texts).toContain('Z(2 ; 0)');
	});
	it('point hors de l’écran : pas d’étiquette', () => {
		const { g, log } = fakeContext();
		const p = base();
		p.st.cur = [50];
		p.st.nm = ['A'];
		renderScope(g, p); // l'écran dure 10 ms
		expect(log.texts.some((t) => t.startsWith('A('))).toBe(false);
	});
	it('erreurs explicites : taille ou réglage invalide', () => {
		const { g } = fakeContext();
		expect(() => renderScope(g, { ...base(), W: 0 })).toThrow(RangeError);
		expect(() => renderScope(g, { ...base(), tb: 0 })).toThrow(/réglages/);
	});
});
