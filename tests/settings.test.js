import { describe, expect, it } from 'vitest';
import { SETTINGS_DEFAULTS, parseSettings } from '../src/lib/settings.js';

describe('parseSettings', () => {
	it('valeurs par défaut sans réglage enregistré', () => {
		expect(parseSettings(null)).toEqual(SETTINGS_DEFAULTS);
	});
	it('complète les clés absentes', () => {
		expect(parseSettings({ volume: 80 })).toEqual({ ...SETTINGS_DEFAULTS, volume: 80 });
	});
	it('erreur pour une valeur hors bornes, un mauvais type ou une clé inconnue', () => {
		expect(() => parseSettings({ volume: 120 })).toThrow(RangeError);
		expect(() => parseSettings({ tipSeconds: 1 })).toThrow(RangeError);
		expect(() => parseSettings({ sounds: 'oui' })).toThrow(TypeError);
		expect(() => parseSettings({ couleur: 'rouge' })).toThrow(RangeError);
		expect(() => parseSettings([])).toThrow(TypeError);
	});
});
