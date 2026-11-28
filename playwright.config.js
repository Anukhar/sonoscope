import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
	testDir: 'tests/e2e',
	reporter: 'list',
	// En local, 2 navigateurs à la fois au plus : 4 (défaut sur 8 cœurs) saturent 7 Go de RAM.
	workers: process.env.CI ? undefined : 2,
	use: { baseURL: `http://localhost:${PORT}` },
	webServer: {
		command: `npm run preview -- --port ${PORT} --strictPort`,
		url: `http://localhost:${PORT}`,
		reuseExistingServer: !process.env.CI
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } }
	]
});
