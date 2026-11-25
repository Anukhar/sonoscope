import { test, expect } from '@playwright/test';

// Interface : raccourcis clavier, menus déroulants, aide, thème, projection, réglages de l'oscilloscope.
test.beforeEach(async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
});

test('raccourcis : ← → changent la fréquence, ↑ ↓ l’intensité', async ({ page }) => {
	await page.keyboard.press('Shift+ArrowRight');
	await expect(page.locator('#rF')).toHaveText('880 Hz');
	await page.keyboard.press('Shift+ArrowLeft');
	await page.keyboard.press('Shift+ArrowLeft');
	await expect(page.locator('#rF')).toHaveText('220 Hz');
	const before = await page.locator('#aTxt').textContent();
	await page.keyboard.press('Shift+ArrowUp');
	await expect(page.locator('#aTxt')).not.toHaveText(before);
});

test('raccourci Espace : démarre puis arrête le son', async ({ page }) => {
	await page.keyboard.press(' ');
	await expect(page.locator('#ledTxt')).toHaveText('Son en cours');
	await page.keyboard.press(' ');
	await expect(page.locator('#ledTxt')).toHaveText('Son arrêté');
});

test('un bruit n’a pas de fréquence : ← → sans effet, description affichée', async ({ page }) => {
	await page.locator('#kind button[data-k="bruit"]').click();
	await expect(page.locator('#rF')).toHaveText('—');
	await expect(page.locator('#nzNote')).toBeVisible();
	await expect(page.locator('#nzDesc')).toContainText('Bruit blanc');
	await page.keyboard.press('ArrowRight');
	await expect(page.locator('#rF')).toHaveText('—');
	await page.locator('#variant button[data-w="pink"]').click();
	await expect(page.locator('#rD')).toHaveText('Bruit rose');
	await page.locator('#kind button[data-k="pur"]').click();
	await expect(page.locator('#rF')).toHaveText('440 Hz');
});

test('fréquence saisie : décimale acceptée, valeur invalide remplacée par la fréquence actuelle', async ({
	page
}) => {
	await page.locator('#fn').fill('1000.5');
	await page.locator('#fn').press('Enter');
	await expect(page.locator('#rF')).toHaveText('1 kHz');
	await page.locator('#fn').fill('-3');
	await page.locator('#fn').press('Enter');
	await expect(page.locator('#fn')).toHaveValue('1001');
});

test('menu déroulant de la base de temps : clavier et souris', async ({ page }) => {
	await page.locator('#t-osc').click();
	await page.locator('#tbAuto').uncheck();
	const btn = page.locator('.dd .ddb').first();
	await btn.focus();
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('.dd.open')).toHaveCount(1);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page.locator('.dd.open')).toHaveCount(0);
	await expect(page.locator('#tbTxt')).not.toContainText('auto');
	await btn.click();
	await page.keyboard.press('Escape');
	await expect(page.locator('.dd.open')).toHaveCount(0);
});

test('aide : s’ouvre avec ⓘ, se ferme avec Échap', async ({ page }) => {
	await page.locator('#kbBtn').click();
	await expect(page.locator('#help')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#help')).toBeHidden();
});

test('thème clair mémorisé après rechargement', async ({ page }) => {
	await page.locator('#thBtn').click();
	await expect(page.locator('html')).toHaveClass(/light/);
	await page.reload();
	await expect(page.locator('html')).toHaveClass(/light/);
	await page.locator('#thBtn').click();
	await page.reload();
	await expect(page.locator('html')).not.toHaveClass(/light/);
});

test('projection : P entre, Échap sort', async ({ page }) => {
	await page.keyboard.press('p');
	await expect(page.locator('body')).toHaveClass(/proj/);
	await expect(page.locator('#projBtn')).toHaveText(/Quitter/);
	await page.keyboard.press('Escape');
	await expect(page.locator('body')).not.toHaveClass(/proj/);
	await expect(page.locator('#projBtn')).toHaveText(/Projection/);
});

test('oscilloscope : base de temps manuelle, mémoriser la trace', async ({ page }) => {
	await page.locator('#t-osc').click();
	await expect(page.locator('#tbTxt')).toContainText('auto');
	await page.locator('#tbAuto').uncheck();
	await expect(page.locator('#tb')).toBeEnabled();
	await page.locator('#mem').click();
	await page.locator('#clr').click();
	await page.locator('#vsAuto').uncheck();
	await expect(page.locator('#vsTxt')).not.toContainText('auto');
});

test('spot : désactivé au départ, vitesse en Auto, la trace s’anime', async ({ page }) => {
	await page.locator('#t-osc').click();
	await expect(page.locator('#spot')).not.toBeChecked();
	await expect(page.locator('#swAuto')).toBeChecked();
	await expect(page.locator('#sw')).toBeDisabled();
	const shot = () => page.locator('#cv').evaluate((c) => c.toDataURL());
	const still = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).toBe(still); // sans spot, l'écran ne bouge pas
	await page.locator('#spot').check();
	await expect(page.locator('#sw')).toBeDisabled(); // Auto
	const a = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).not.toBe(a);
	await page.locator('#swAuto').uncheck();
	await expect(page.locator('#sw')).toBeEnabled();
	await page.locator('#spot').uncheck();
	const b = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).toBe(b);
});

test('spot : le ralenti est affiché ; le mode réel montre une trace continue', async ({ page }) => {
	await page.locator('#t-osc').click();
	await expect(page.locator('#swTxt')).toHaveText('');
	await page.locator('#spot').check();
	await expect(page.locator('#swTxt')).toContainText('Ralenti ×');
	await page.locator('#swAuto').uncheck();
	await page.locator('#sw').evaluate((el) => {
		el.value = 'real';
		el.dispatchEvent(new Event('change', { bubbles: true }));
	});
	await expect(page.locator('#swTxt')).toHaveText('Vitesse réelle');
	const shot = () => page.locator('#cv').evaluate((c) => c.toDataURL());
	const a = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).toBe(a); // balayage trop rapide pour être vu : trace fixe
	await page.locator('#swAuto').check();
	await expect(page.locator('#swTxt')).toContainText('Ralenti ×');
});
