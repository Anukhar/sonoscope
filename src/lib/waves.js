// Familles et noms des signaux du générateur.
import { NOISES } from './acoustics.js';

export const KINDS = { pur: ['sine'], complexe: ['triangle', 'square', 'sawtooth'], bruit: NOISES };

export const VLAB = {
	triangle: 'Triangulaire',
	square: 'Carré',
	sawtooth: 'Dent de scie',
	white: 'Blanc',
	pink: 'Rose',
	brown: 'Brun',
	blue: 'Bleu',
	violet: 'Violet',
	grey: 'Gris'
};

export const NDESC = {
	white: 'Même énergie à toutes les fréquences : un souffle aigu, comme une radio mal réglée.',
	pink: "Même énergie dans chaque octave : plus doux, proche d'une pluie ou d'une cascade.",
	brown: 'Énergie surtout dans les graves : un grondement, comme des vagues ou un orage lointain.',
	blue: "Plus d'énergie dans les aigus que le bruit blanc : un sifflement.",
	violet: 'Énergie très concentrée dans les aigus : un chuintement très aigu.',
	grey: "Corrigé pour que l'oreille perçoive toutes les fréquences avec la même force (ici d'après la pondération A)."
};

// Famille d'un signal : 'pur', 'complexe' ou 'bruit'.
export function kindOf(wave) {
	const k = Object.keys(KINDS).find((key) => KINDS[key].includes(wave));
	if (!k) throw new RangeError(`kindOf : signal inconnu « ${wave} »`);
	return k;
}
