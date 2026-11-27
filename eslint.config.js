import js from '@eslint/js';
import globals from 'globals';

export default [
	{ ignores: ['dist/', 'node_modules/', 'test-results/', 'playwright-report/'] },
	js.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			'no-var': 'error',
			'prefer-const': 'error',
			eqeqeq: ['error', 'always'],
			'no-empty': 'error',
			'no-implied-eval': 'error',
			'no-new-func': 'error'
		}
	},
	{
		// Tout HTML injecté doit être un gabarit constant : chaque usage est justifié en commentaire.
		files: ['src/**/*.js'],
		rules: {
			'no-restricted-properties': [
				'error',
				{
					property: 'innerHTML',
					message: 'textContent ou éléments ; sinon justifier (gabarit constant).'
				},
				{ property: 'outerHTML', message: 'textContent ou éléments.' },
				{ property: 'insertAdjacentHTML', message: 'textContent ou éléments ; sinon justifier.' }
			]
		}
	}
];
