import { test, expect } from '@playwright/test';

// Activités et réglages : Son ou bruit ?, Durée d'exposition, Audiogramme, calibration, frises.
test.beforeEach(async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
});

const goActivity = async (page, key) => {
	await page.locator('#t-act').click();
	await page.locator(`#actSeg button[data-a="${key}"]`).click();
};
const reset = (page, key) => page.locator(`.actctl[data-a="${key}"] .ic[data-c="reset"]`).click();

test('Son ou bruit ? : répondre, score, œil sans point, réinitialiser', async ({ page }) => {
	await goActivity(page, 'sob');
	await expect(page.locator('#sobAns button').first()).toBeDisabled();
	await page.locator('#sobNew').click();
	await expect(page.locator('#sobAns button').first()).toBeEnabled();
	await expect(page.locator('#sobQ')).toContainText('Écoute');
	await page.locator('#sobAns button[data-k="pur"]').click();
	await expect(page.locator('#sobScore')).toHaveText(/^[01] \/ 1$/);
	await expect(page.locator('#sobFb')).toContainText('était');
	await expect(page.locator('#sobAns button').first()).toBeDisabled();

	await page.locator('#sobNew').click();
	await expect(page.locator('#sobEye')).toBeEnabled();
	await page.locator('#sobEye').click();
	await expect(page.locator('#sobScore')).toHaveText(/^[01] \/ 1$/); // l'œil ne compte pas
	await expect(page.locator('#sobFb')).toContainText('Réponse');

	await reset(page, 'sob');
	await expect(page.locator('#sobScore')).toHaveText('0 / 0');
	await expect(page.locator('#sobFb')).toHaveText('');
});

test('Durée d’exposition : la bonne réponse suit la règle des 3 dB', async ({ page }) => {
	const expected = {
		83: '4 h',
		86: '2 h',
		89: '1 h',
		92: '30 min',
		95: '15 min',
		98: '7 min 30 s',
		101: '3 min 45 s'
	};
	await goActivity(page, 'exp');
	await page.locator('#expNew').click();
	const level = Number((await page.locator('#expL').textContent()).match(/\d+/)[0]);
	await expect(page.locator('#dbq')).toBeVisible();
	await page.locator(`#expAns button[data-d="${expected[level]}"]`).click();
	await expect(page.locator('#expScore')).toHaveText('1 / 1');
	await expect(page.locator('#expFb')).toContainText('Juste');
	await expect(page.locator('#expFb')).toContainText('80 +');

	await page.locator('#expNew').click();
	const level2 = Number((await page.locator('#expL').textContent()).match(/\d+/)[0]);
	expect(level2).not.toBe(level);
	const wrong = Object.values(expected).find((d) => d !== expected[level2]);
	await page.locator(`#expAns button[data-d="${wrong}"]`).click();
	await expect(page.locator('#expScore')).toHaveText('1 / 2');
	await expect(page.locator('#expFb')).toContainText('Non');

	await reset(page, 'dur');
	await expect(page.locator('#expScore')).toHaveText('0 / 0');
	await expect(page.locator('#expL')).toHaveText('—');
});

test('Audiogramme : le graphique remplace l’écran, une réponse donne la correction', async ({
	page
}) => {
	await goActivity(page, 'aud');
	await page.locator('#audNew').click();
	await expect(page.locator('#fig')).toHaveClass(/aud/);
	await expect(page.locator('#audg svg')).toBeVisible();
	await page.locator('#audAns button[data-p="normal"]').click();
	await expect(page.locator('#audScore')).toHaveText(/^[01] \/ 1$/);
	await expect(page.locator('#audFb')).toContainText('était');

	await page.locator('#audNew').click();
	await page.locator('#audEye').click();
	await expect(page.locator('#audFb')).toContainText('Réponse');
	await expect(page.locator('#audScore')).toHaveText(/^[01] \/ 1$/);

	await reset(page, 'aud');
	await expect(page.locator('#fig')).not.toHaveClass(/aud/);
	await expect(page.locator('#audScore')).toHaveText('0 / 0');
});

test('niveau CAP : l’Audiogramme est masqué', async ({ page }) => {
	await page.locator('[data-lvl="cap"]').first().click();
	await page.locator('#t-act').click();
	await expect(page.locator('#actSeg button[data-a="aud"]')).toBeHidden();
});

test('calibration : valeur mémorisée, puis réinitialisée', async ({ page }) => {
	await page.locator('#t-osc').click();
	await page.locator('#regSeg button[data-r="niv"]').click();
	await expect(page.locator('#calSt')).toContainText('indicatives');
	await expect(page.locator('#rL')).toContainText('≈');
	await page.locator('#calIn').fill('70');
	await page.locator('#calBtn').click();
	await expect(page.locator('#calSt')).toContainText('mesure au sonomètre');
	await expect(page.locator('#rL')).not.toContainText('≈');
	const level = await page.locator('#rL').textContent();

	await page.reload();
	await page.locator('#t-osc').click();
	await page.locator('#regSeg button[data-r="niv"]').click();
	await expect(page.locator('#calSt')).toContainText('mesure au sonomètre');
	await expect(page.locator('#rL')).toHaveText(level);

	await page.locator('#calReset').click();
	await expect(page.locator('#calSt')).toContainText('indicatives');
	await expect(page.locator('#rL')).toContainText('≈');
});

test('frises : cases mémorisées, détails en projection', async ({ page }) => {
	await page.locator('#t-osc').click();
	await page.locator('#regSeg button[data-r="fri"]').click();
	await page.locator('#cSrc').uncheck();
	await expect(page.locator('#frises')).toHaveClass(/hide-src/);
	await page.reload();
	await page.locator('#t-osc').click();
	await page.locator('#regSeg button[data-r="fri"]').click();
	await expect(page.locator('#cSrc')).not.toBeChecked();
	await expect(page.locator('#frises')).toHaveClass(/hide-src/);

	await expect(page.locator('#fdetBtn')).toHaveText(/Afficher les sources/);
	await page.locator('#fdetBtn').click();
	await expect(page.locator('body')).toHaveClass(/fdet/);
	await expect(page.locator('#fdetBtn')).toHaveText(/Masquer les sources/);
});

test('Bruit et santé : l’échelle des niveaux remplace le spectre', async ({ page }) => {
	await expect(page.locator('#spec')).toBeVisible();
	await goActivity(page, 'exp');
	await expect(page.locator('#spec')).toBeHidden();
	await expect(page.locator('#dbTop .dbscale')).toBeVisible();
	await page.locator('#actSeg button[data-a="freq"]').click();
	await expect(page.locator('#spec')).toBeVisible();
});

test('Âge de l’oreille : deux sens donnent une moyenne ; ↻ efface ; ■ interrompt', async ({
	page
}) => {
	await goActivity(page, 'age');
	await page.locator('#swUp').click();
	await expect(page.locator('#swHit')).toBeEnabled();
	await page.locator('#swHit').click();
	await page.locator('#swDown').click();
	await expect(page.locator('#swHit')).toBeEnabled();
	await expect(page.locator('#swHit')).toHaveText("J'entends le son !");
	await page.locator('#swHit').click();
	await expect(page.locator('#swRes')).toContainText('Décroissant');
	await expect(page.locator('#swRes')).toContainText('Limite moyenne');

	await reset(page, 'age');
	await expect(page.locator('#swRes')).toContainText('Fais les deux');

	await page.locator('#swUp').click();
	await expect(page.locator('#swHit')).toBeEnabled();
	await page.locator('.actctl[data-a="age"] .ic[data-c="stop"]').click();
	await expect(page.locator('#swHit')).toBeDisabled();
	await expect(page.locator('#led')).not.toHaveClass(/on/);
});
