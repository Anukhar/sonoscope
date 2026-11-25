import { test, expect } from '@playwright/test';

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
	await expect(page.locator('#rD')).toHaveText('Audible');
	await expect(page.locator('#rH')).toHaveText('Médium');
	expect(errors).toEqual([]);
});

test('un préréglage change la fréquence et le domaine', async ({ page }) => {
	await page.goto('/');
	await page.locator('#presets button[data-f="15000"]').click();
	await expect(page.locator('#rF')).toHaveText('15 kHz');
	await page.locator('#presets button[data-f="22000"]').click();
	await expect(page.locator('#rD')).toHaveText('Ultrason');
	await page.locator('#presets button[data-f="10"]').click();
	await expect(page.locator('#rD')).toHaveText('Infrason');
});

test('les onglets, les activités et le niveau CAP fonctionnent', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/');
	await page.locator('#t-act').click();
	await expect(page.locator('#p-act')).toBeVisible();
	await expect(page.locator('#rF')).toHaveText('?');
	await page.locator('#actSeg button[data-a="exp"]').click();
	await expect(page.locator('#bsDur')).toBeVisible();
	await page.locator('#expNew').click();
	await expect(page.locator('#expL')).toContainText('dB(A)');
	await page.locator('[data-lvl="cap"]').first().click();
	await expect(page.locator('#lvlTxt')).toHaveText('CAP');
	expect(errors).toEqual([]);
});

test('le thème et la projection se basculent', async ({ page }) => {
	await page.goto('/');
	await page.locator('#thBtn').click();
	await expect(page.locator('html')).toHaveClass(/light/);
	await page.keyboard.press('p');
	await expect(page.locator('body')).toHaveClass(/proj/);
});

test('Âge de l’oreille : un balayage puis un clic donnent un résultat', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/');
	await page.locator('#t-act').click();
	await page.locator('#actSeg button[data-a="age"]').click();
	await page.locator('#swUp').click();
	await expect(page.locator('#swHit')).toBeEnabled();
	await page.locator('#swHit').click();
	await expect(page.locator('#swRes')).toContainText('Croissant');
	await expect(page.locator('#swHit')).toBeDisabled();
	expect(errors).toEqual([]);
});

test('le niveau CAP est mémorisé après rechargement', async ({ page }) => {
	await page.goto('/');
	await page.locator('[data-lvl="cap"]').first().click();
	await page.reload();
	await expect(page.locator('#lvlTxt')).toHaveText('CAP');
});
