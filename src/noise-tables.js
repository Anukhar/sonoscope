// Bruits précalculés pour l'affichage (reproductibles) et leur niveau A relatif à un son de 1 kHz.
import { NOISES, genNoise, rng32 } from './lib/acoustics.js';

export const DRAW_SR = 48000;
const SAMPLES = 65536;

export const NZ = {}; // échantillons de chaque bruit
export const NZA = {}; // niveau A d'un bruit de crête 1, en dB, par rapport à un son de 1 kHz
NOISES.forEach((type, i) => {
	const g = genNoise(type, SAMPLES, DRAW_SR, rng32(7 + i));
	NZ[type] = g.data;
	NZA[type] = 20 * Math.log10(g.rmsA / Math.SQRT1_2);
});

export const noise = { tables: NZ, sr: DRAW_SR };
