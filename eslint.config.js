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
			// localStorage et plein écran peuvent être indisponibles : le catch vide est voulu.
			'no-empty': ['error', { allowEmptyCatch: true }],
			'no-unused-vars': ['error', { caughtErrors: 'none' }]
		}
	}
];
