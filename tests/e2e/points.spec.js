import { test, expect } from '@playwright/test';
import { openActivity } from './helpers.js';

// Points de mesure de l'oscilloscope : placer, déplacer, renommer, supprimer (activité Calcul de fréquence).
test.beforeEach(async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
	await page.locator('#t-act').click();
	await openActivity(page, 'freq');
	await expect(page.locator('#actFreq')).toBeVisible();
	// les clics sont donnés en coordonnées : l'écran doit être entièrement dans la fenêtre
	await page.locator('#fig').evaluate((el) => el.scrollIntoView({ block: 'center' }));
});

// Clic à une fraction de la largeur de l'écran de l'oscilloscope, à mi-hauteur.
async function clickAt(page, frac) {
	const box = await page.locator('#fig').boundingBox();
	await page.mouse.click(box.x + box.width * frac, box.y + box.height / 2);
}

const names = (page) => page.locator('#plist .pname').evaluateAll((els) => els.map((e) => e.value));
const times = (page) =>
	page.locator('#plist input[data-i]').evaluateAll((els) => els.map((e) => Number(e.value)));

test('un clic place un point, nommé A, B, C dans l’ordre', async ({ page }) => {
	await clickAt(page, 0.2);
	await clickAt(page, 0.4);
	await clickAt(page, 0.6);
	expect(await names(page)).toEqual(['A', 'B', 'C']);
	const t = await times(page);
	expect(t[0]).toBeLessThan(t[1]);
	expect(t[1]).toBeLessThan(t[2]);
});

test('au plus 4 points : le 5e clic affiche un message', async ({ page }) => {
	for (const f of [0.1, 0.3, 0.5, 0.7]) await clickAt(page, f);
	await expect(page.locator('#plist .prow')).toHaveCount(4);
	await expect(page.locator('#pAdd')).toBeDisabled();
	await clickAt(page, 0.9);
	await expect(page.locator('#ptMax')).toBeVisible();
	await expect(page.locator('#plist .prow')).toHaveCount(4);
});

test('glisser un point change son temps', async ({ page }) => {
	await clickAt(page, 0.3);
	const [t0] = await times(page);
	const box = await page.locator('#fig').boundingBox();
	const y = box.y + box.height / 2;
	await page.mouse.move(box.x + box.width * 0.3, y);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width * 0.6, y, { steps: 5 });
	await page.mouse.up();
	const [t1] = await times(page);
	expect(t1).toBeGreaterThan(t0 * 1.5);
	expect(await names(page)).toEqual(['A']);
});

test('clic droit : renommer puis supprimer un point', async ({ page }) => {
	await clickAt(page, 0.3);
	await clickAt(page, 0.6);
	const box = await page.locator('#fig').boundingBox();
	await page.mouse.click(box.x + box.width * 0.3, box.y + box.height / 2, { button: 'right' });
	await expect(page.locator('#ptPop')).toBeVisible();
	await page.locator('#ppName').fill('Z');
	await page.locator('#ppOk').click();
	await expect(page.locator('#ptPop')).toBeHidden();
	expect(await names(page)).toEqual(['Z', 'B']);

	await page.mouse.click(box.x + box.width * 0.6, box.y + box.height / 2, { button: 'right' });
	await page.locator('#ppDel').click();
	expect(await names(page)).toEqual(['Z']);
});

test('l’éditeur modifie le temps ; un clic droit dans le vide le ferme', async ({ page }) => {
	await clickAt(page, 0.4);
	const box = await page.locator('#fig').boundingBox();
	await page.mouse.click(box.x + box.width * 0.4, box.y + box.height / 2, { button: 'right' });
	await page.locator('#ppT').fill('0.25');
	await page.locator('#ppOk').click();
	expect(await times(page)).toEqual([0.25]);
	// loin du point posé à 0,25 ms (sur un petit écran, le bord gauche en est trop proche)
	await page.mouse.click(box.x + box.width * 0.95, box.y + box.height / 2, { button: 'right' });
	await expect(page.locator('#ptPop')).toBeHidden();
});

test('la liste : ajouter, saisir un temps, supprimer, tout effacer', async ({ page }) => {
	await page.locator('#pAdd').click();
	await expect(page.locator('#plist .prow')).toHaveCount(1);
	await page.locator('#plist input[data-i="0"]').fill('1.5');
	await page.locator('#plist input[data-i="0"]').press('Tab');
	expect(await times(page)).toEqual([1.5]);
	await page.locator('#plist .del').first().click();
	await expect(page.locator('#plist .prow')).toHaveCount(0);
	await clickAt(page, 0.5);
	await page.locator('#ptsClr').click();
	await expect(page.locator('#plist .prow')).toHaveCount(0);
});

test('un nom contenant des guillemets reste dans l’attribut aria-label sans casser la ligne', async ({
	page
}) => {
	await clickAt(page, 0.5);
	await page.locator('#plist .pname').fill('"x');
	await page.locator('#plist .pname').press('Tab');
	await expect(page.locator('#plist .prow')).toHaveCount(1);
	await expect(page.locator('#plist .del')).toHaveAttribute('aria-label', 'Supprimer le point "x');
	await expect(page.locator('#plist input[data-i="0"]')).toHaveAttribute(
		'aria-label',
		'Temps du point "x en ms'
	);
});

test('vérifier : réponses vide, négative, juste et fausse', async ({ page }) => {
	// 440 Hz par défaut : le retour dépend seulement de l'écart avec la fréquence réglée.
	await page.locator('#mChk').click();
	await expect(page.locator('#mFb')).toContainText("Saisis d'abord");
	await page.locator('#mF').fill('-5');
	await page.locator('#mChk').click();
	await expect(page.locator('#mFb')).toContainText("Saisis d'abord");
	await page.locator('#mF').fill('445');
	await page.locator('#mChk').click();
	await expect(page.locator('#mFb')).toContainText('Juste');
	await expect(page.locator('#mFb')).toHaveClass(/ok/);
	await page.locator('#mF').fill('480');
	await page.locator('#mChk').click();
	await expect(page.locator('#mFb')).toContainText('Presque');
	await page.locator('#mF').fill('2');
	await page.locator('#mChk').click();
	await expect(page.locator('#mFb')).toContainText('Pas encore');
});

test('solution et signal mystère', async ({ page }) => {
	await page.locator('#mSol').click();
	await expect(page.locator('#mSolTxt')).toContainText('f = 1 ÷ T = 440 Hz');
	await page.locator('#mys').click();
	await expect(page.locator('#rF')).toHaveText('?'); // valeurs cachées
	await page.locator('#exBtn').click();
	await expect(page.locator('#rF')).not.toHaveText('?');
	await page.locator('.actctl[data-a="freq"] .ic[data-c="reset"]').click();
	await expect(page.locator('#mFb')).toHaveText('');
	await expect(page.locator('#mSolTxt')).toBeHidden();
});

test('fréquence secrète : fixe la fréquence sans l’afficher', async ({ page }) => {
	await page.locator('#fSec2').fill('1000');
	await page.locator('#fSec2').press('Enter');
	await expect(page.locator('#fSec2')).toHaveValue('');
	await page.locator('#exBtn').click();
	await expect(page.locator('#rF')).toHaveText('1 kHz');
});

test("mode d'emploi des points : dans l'activité, effacé dès le premier point", async ({
	page
}) => {
	await expect(page.locator('#curTxt')).toBeVisible();
	await expect(page.locator('#curTxt')).toContainText('Clic gauche');
	await clickAt(page, 0.5);
	await expect(page.locator('#curTxt')).toBeHidden();
	await page.locator('#ptsClr').click();
	await expect(page.locator('#curTxt')).toBeVisible();
});

test('onglet Instrument : un clic sur l’écran ne place pas de point', async ({ page }) => {
	await page.locator('#t-gen').click();
	await clickAt(page, 0.3);
	await page.locator('#t-act').click();
	await expect(page.locator('#plist .prow')).toHaveCount(0);
});
