import { test, expect } from '@playwright/test';
import { openActivity } from './helpers.js';

// Parcours de base : l'application démarre, aucune erreur, les mesures réagissent aux réglages.
test.beforeEach(async ({ page }) => {
	// Les polices Google ne sont pas nécessaires au test : on évite le réseau.
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
});

function watchErrors(page) {
	const errors = [];
	page.on('pageerror', (e) => errors.push(String(e)));
	page.on('console', (m) => {
		if (m.type() === 'error' && !/fonts\.|net::ERR|Failed to load resource/.test(m.text())) {
			errors.push(m.text());
		}
	});
	return errors;
}

test('démarre sans erreur avec 440 Hz', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/');
	await expect(page.locator('#rF')).toHaveText('440 Hz');
	await expect(page.locator('#rT')).toContainText('2,27 ms');
	await expect(page.locator('#rH')).toHaveText('Médium');
	expect(errors).toEqual([]);
});

test('un préréglage change la fréquence ; il n’est enfoncé qu’après un clic', async ({ page }) => {
	await page.goto('/');
	const btn = (f) => page.locator(`#presets button[data-f="${f}"]`);
	await expect(page.locator('#presets button')).toHaveText([
		'20 Hz',
		'320 Hz',
		'440 Hz',
		'4 kHz',
		'15 kHz',
		'20 kHz'
	]);
	// 440 Hz au départ, sans clic : bouton non enfoncé
	await expect(btn(440)).toHaveAttribute('aria-pressed', 'false');
	await btn(15000).click();
	await expect(page.locator('#rF')).toHaveText('15 kHz');
	await expect(btn(15000)).toHaveAttribute('aria-pressed', 'true');
	await btn(320).click();
	await expect(btn(320)).toHaveAttribute('aria-pressed', 'true');
	await expect(btn(15000)).toHaveAttribute('aria-pressed', 'false');
	// fréquence changée au curseur : plus aucun bouton enfoncé
	await page.locator('#fs').press('ArrowRight');
	await expect(page.locator('#presets button[aria-pressed="true"]')).toHaveCount(0);
});

test('les onglets, les activités et le niveau CAP fonctionnent', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/');
	await page.locator('#t-act').click();
	await expect(page.locator('#p-act')).toBeVisible();
	await expect(page.locator('#rF')).toHaveText('?');
	await openActivity(page, 'exp');
	await expect(page.locator('#bsDur')).toBeVisible();
	await page.locator('#expNew').click();
	await expect(page.locator('#expL')).toContainText('dB(A)');
	expect(errors).toEqual([]);
});

test('le thème et la projection se basculent', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/light/);
	await page.locator('#menuBtn').click();
	await page.locator('#thBtn').click();
	await expect(page.locator('html')).not.toHaveClass(/light/);
	await page.keyboard.press('Escape');
	await page.keyboard.press('p');
	await expect(page.locator('body')).toHaveClass(/proj/);
});

test('Âge de l’oreille : un balayage puis un clic donnent un résultat', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/');
	await page.locator('#t-act').click();
	await openActivity(page, 'age');
	await page.locator('#swUp').click();
	await expect(page.locator('#swHit')).toBeEnabled();
	await page.locator('#swHit').click();
	await expect(page.locator('#swRes')).toContainText('Croissant');
	await expect(page.locator('#swHit')).toBeDisabled();
	expect(errors).toEqual([]);
});
