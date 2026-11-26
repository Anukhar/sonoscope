import { describe, expect, it } from 'vitest';
import { MAX_TRACES, TRACE_COLORS, addTrace, removeTrace, traceLabel } from '../src/lib/traces.js';

const sine = (f) => ({ f, a: 50, wave: 'sine' });

describe('tracés mémorisés', () => {
	it('2 tracés au plus, chacun à sa place, de couleurs différentes', () => {
		expect(MAX_TRACES).toBe(2);
		const list = addTrace(addTrace([], sine(100), 0), sine(200), 0);
		expect(list.map((t) => t.slot)).toEqual([0, 1]);
		expect(list[0].color).not.toBe(list[1].color);
		expect(() => addTrace(list, sine(50), 0)).toThrow(RangeError);
	});
	it('couleur tirée au hasard parmi les couleurs libres', () => {
		expect(addTrace([], sine(100), 0)[0].color).toBe(0);
		expect(addTrace([], sine(100), 0.99)[0].color).toBe(TRACE_COLORS.length - 1);
		const one = addTrace([], sine(100), 0);
		expect(addTrace(one, sine(200), 0)[1].color).toBe(1);
		expect(() => addTrace([], sine(100), 1)).toThrow(RangeError);
	});
	it('une place libérée est reprise ; un bruit ne se mémorise pas', () => {
		let list = addTrace(addTrace([], sine(100), 0), sine(200), 0);
		list = removeTrace(list, 0);
		expect(addTrace(list, sine(300), 0.5).at(-1).slot).toBe(0);
		expect(() => removeTrace(list, 0)).toThrow(RangeError);
		expect(() => addTrace([], { f: 440, a: 50, wave: 'pink' }, 0)).toThrow(RangeError);
	});
	it('légende : fréquence, type de son complexe, nom du bruit, ou « ? »', () => {
		expect(traceLabel(sine(440), false)).toBe('440 Hz');
		expect(traceLabel({ f: 440, wave: 'square' }, false)).toBe('440 Hz · Carré');
		expect(traceLabel({ f: 440, wave: 'pink' }, false)).toBe('Bruit rose');
		expect(traceLabel(sine(440), true)).toBe('?');
	});
});
