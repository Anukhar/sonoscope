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
			'no-empty': 'error'
		}
	}
];
