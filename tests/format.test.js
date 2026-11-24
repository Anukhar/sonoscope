import { describe, expect, it } from 'vitest';
import { fmtDB, fmtDur, fmtF, fmtT, nf } from '../src/lib/format.js';

// toLocaleString('fr-FR') utilise des espaces insécables : on les normalise pour comparer.
const n = (s) => s.replace(new RegExp('[\u202f\u00a0]', 'g'), ' ');

describe('format', () => {
	it('nf : virgule décimale française', () => {
		expect(nf(2.27, 2)).toBe('2,27');
	});
	it('fmtF : Hz sous 1 kHz, kHz au-dessus', () => {
		expect(fmtF(5)).toBe('5 Hz');
		expect(fmtF(440)).toBe('440 Hz');
		expect(n(fmtF(15000))).toBe('15 kHz');
		expect(n(fmtF(1500))).toBe('1,5 kHz');
	});
	it('fmtT : µs sous 1 ms, ms au-dessus', () => {
		expect(fmtT(0.5)).toBe('500 µs');
		expect(fmtT(0.01)).toBe('10 µs');
		expect(fmtT(2.2727)).toBe('2,27 ms');
		expect(fmtT(20)).toBe('20 ms');
	});
	it('fmtDB : silence, ultrason, niveau', () => {
		expect(fmtDB(null)).toBe('Silence');
		expect(fmtDB(undefined)).toBe('— dB(A)');
		expect(fmtDB(84.6)).toBe('85 dB(A)');
	});
	it('fmtDur : heures, minutes, secondes', () => {
		expect(fmtDur(8)).toBe('8 h');
		expect(fmtDur(1.5)).toBe('1 h 30 min');
		expect(fmtDur(0.25)).toBe('15 min');
		expect(fmtDur(0.125)).toBe('7,5 min');
		expect(fmtDur(1 / 120)).toBe('30 s');
	});
});
