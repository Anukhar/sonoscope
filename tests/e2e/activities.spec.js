import { test, expect } from '@playwright/test';
import { openActivity } from './helpers.js';

// Activités et réglages : Son ou bruit ?, Durée d'exposition, Audiogramme, calibration, frises.
test.beforeEach(async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
});

const goActivity = async (page, key) => {
	await page.locator('#t-act').click();
	await openActivity(page, key);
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

test('calibration : fenêtre, valeur gardée dans le champ, croix pour effacer', async ({ page }) => {
	await expect(page.locator('#calVal')).toHaveText('– dB(A)');
	await expect(page.locator('#calDel')).toBeHidden();
	await expect(page.locator('#calOpen')).toHaveText('Calibration');
	await expect(page.locator('#calOpen')).not.toHaveClass(/\bon\b/);
	await expect(page.locator('#rL')).toContainText('≈');
	await page.locator('#calOpen').click();
	await expect(page.locator('#calDlg')).toBeVisible();
	await expect(page.locator('#calSt')).toContainText('indicatives');
	await page.locator('#calIn').fill('72');
	await page.locator('#calIn').press('Enter');
	await expect(page.locator('#calDlg')).toBeHidden();
	await expect(page.locator('#calVal')).toHaveText('72 dB(A)');
	await expect(page.locator('#calDel')).toBeVisible();
	await expect(page.locator('#calOpen')).toHaveText('Calibré');
	await expect(page.locator('#calOpen')).toHaveClass(/\bon\b/);
	await expect(page.locator('#rL')).not.toContainText('≈');
	const level = await page.locator('#rL').textContent();

	await page.reload();
	await expect(page.locator('#calVal')).toHaveText('72 dB(A)');
	await expect(page.locator('#rL')).toHaveText(level);

	// la fenêtre garde la dernière valeur ; la croix du champ le vide
	await page.locator('#calOpen').click();
	await expect(page.locator('#calSt')).toContainText('mesure au sonomètre');
	await expect(page.locator('#calIn')).toHaveValue('72');
	await page.locator('#calInX').click();
	await expect(page.locator('#calIn')).toHaveValue('');
	await expect(page.locator('#calInX')).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(page.locator('#calDlg')).toBeHidden();

	// la croix à côté de la valeur efface la calibration
	await page.locator('#calDel').click();
	await expect(page.locator('#calVal')).toHaveText('– dB(A)');
	await expect(page.locator('#calDel')).toBeHidden();
	await expect(page.locator('#rL')).toContainText('≈');
});

test('sources sonores : volet par-dessus l’oscilloscope, cases mémorisées, croix', async ({
	page
}) => {
	await expect(page.locator('#frise')).not.toHaveClass(/open/);
	const scopeTop = (await page.locator('#scope').boundingBox()).y;
	await page.locator('#srcMenu summary').click();
	await page.locator('#cNat').check();
	await expect(page.locator('#frise')).toHaveClass(/open/);
	await expect(page.locator('#frise')).toHaveClass(/hide-tec/);
	await expect(page.locator('#friseX')).toBeVisible();
	await page.waitForTimeout(400);
	expect((await page.locator('#scope').boundingBox()).y).toBe(scopeTop);
	await page.mouse.click(5, 5);
	await expect(page.locator('#srcMenu')).not.toHaveAttribute('open');
	await page.reload();
	await expect(page.locator('#cNat')).toBeChecked();
	await expect(page.locator('#frise')).toHaveClass(/open/);

	await page.locator('#friseX').click();
	await expect(page.locator('#cNat')).not.toBeChecked();
	await expect(page.locator('#frise')).not.toHaveClass(/open/);
	await expect(page.locator('#friseX')).toBeHidden();
});

test('survol d’une source : ses bornes apparaissent en pointillé sur le spectre', async ({
	page
}) => {
	await page.locator('#srcMenu summary').click();
	await page.locator('#cNat').check();
	await page.mouse.click(5, 5);
	await expect(page.locator('#specB1')).toBeHidden();
	await page.waitForTimeout(400);
	await page.locator('#br0').hover();
	await expect(page.locator('#specB1')).toBeVisible();
	await expect(page.locator('#specB2')).toBeVisible();
	await expect(page.locator('#specB1 b')).toHaveText(/Hz/);
	await expect(page.locator('#specB2 b')).toHaveText(/Hz/);
	await page.mouse.move(5, 5);
	await expect(page.locator('#specB1')).toBeHidden();
	await expect(page.locator('#fc')).toHaveCount(0);
});

test('bouton télécharger : enregistre sonoscope.html', async ({ page }) => {
	const [download] = await Promise.all([
		page.waitForEvent('download'),
		page
			.locator('#menuBtn')
			.click()
			.then(() => page.locator('#dlBtn').click())
	]);
	expect(download.suggestedFilename()).toBe('sonoscope.html');
});

test('projection : Menu à gauche et Projection à droite en haut, frise pleine largeur, panneau à côté de l’écran', async ({
	page
}) => {
	await page.locator('#projBtn').click();
	await expect(page.locator('.head h1')).toBeVisible();
	const vw = await page.evaluate(() => innerWidth);
	// Menu en haut à gauche, Projection en haut à droite
	const menu = await page.locator('.head > #menuBtn').boundingBox(),
		quit = await page.locator('#projBtn').boundingBox();
	expect(menu.y).toBeLessThan(80);
	expect(menu.x).toBeLessThan(40);
	expect(quit.y).toBeLessThan(80);
	expect(vw - (quit.x + quit.width)).toBeLessThan(40);
	// frise au-dessus de l'écran et du panneau, sur toute leur largeur
	const band = await page.locator('.dbtop').boundingBox(),
		scope = await page.locator('.bench > .scope').boundingBox(),
		panel = await page.locator('.bench > .panel').boundingBox();
	expect(band.y + band.height).toBeLessThanOrEqual(scope.y);
	expect(band.x).toBeLessThanOrEqual(scope.x + 1);
	expect(band.x + band.width).toBeGreaterThanOrEqual(panel.x + panel.width - 1);
	// panneau à côté de l'écran : même haut et même hauteur que son cadre
	expect(panel.x).toBeGreaterThan(scope.x + scope.width - 1);
	expect(Math.abs(panel.y - scope.y)).toBeLessThanOrEqual(1);
	expect(Math.abs(panel.height - scope.height)).toBeLessThanOrEqual(1);
});

test('Bruit et santé : l’échelle des niveaux remplace le spectre', async ({ page }) => {
	await expect(page.locator('#spec')).toBeVisible();
	await goActivity(page, 'exp');
	await expect(page.locator('#spec')).toBeHidden();
	await expect(page.locator('#dbTop .dbscale')).toBeVisible();
	await openActivity(page, 'freq');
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

test('Limites du matériel : deux clics donnent une bande, la problématique et un tableau', async ({
	page
}) => {
	await page.locator('#t-act').click();
	await openActivity(page, 'lim');
	await page.locator('#limMat button[data-m="casque"]').click();
	await page.locator('#limUp').click();
	await expect(page.locator('#limHit')).toHaveText("J'entends le son !");
	await page.locator('#limHit').click();
	await expect(page.locator('#limHit')).toHaveText("Je n'entends plus");
	await page.locator('#limHit').click();
	await expect(page.locator('#fig')).toHaveClass(/lim/);
	await expect(page.locator('#limg')).toBeVisible();
	await expect(page.locator('#limg')).toContainText('Problématique');
	await expect(page.locator('#limg .limtab')).toContainText('Casque');
	await expect(page.locator('#limg .lm-mat')).toHaveText('Casque');
	await expect(page.locator('#limHit')).toBeDisabled();
});

test('les valeurs ne sont cachées que dans Activités', async ({ page }) => {
	await expect(page.locator('#rF')).toHaveText('440 Hz');
	await page.locator('#t-act').click();
	await expect(page.locator('#rF')).toHaveText('?');
	await page.locator('#t-gen').click();
	await expect(page.locator('#rF')).toHaveText('440 Hz');
});

// Compte les sources audio démarrées et pas encore arrêtées (oscillateurs et bruits en boucle).
const countSources = (page) =>
	page.addInitScript(() => {
		window.__sources = 0;
		// Firefox définit start / stop sur chaque type de source, pas sur leur parent commun.
		for (const P of [OscillatorNode.prototype, AudioBufferSourceNode.prototype]) {
			const start = P.start,
				stop = P.stop;
			P.start = function (...a) {
				window.__sources++;
				this.__on = true;
				return start.apply(this, a);
			};
			P.stop = function (...a) {
				if (this.__on) window.__sources--;
				this.__on = false;
				return stop.apply(this, a);
			};
		}
	});

test('un seul son à la fois : signaux mystère enchaînés et double clic sur ▶', async ({ page }) => {
	await countSources(page);
	await page.reload();
	await goActivity(page, 'sob');
	for (let i = 0; i < 12; i++) await page.locator('#sobNew').click({ delay: 0 });
	await expect(page.locator('#ledTxt')).toHaveText('Son en cours');
	await expect.poll(() => page.evaluate(() => window.__sources)).toBe(1);

	await page.locator('#play').click(); // arrêt
	await expect.poll(() => page.evaluate(() => window.__sources)).toBe(0);
	await page.locator('#play').dblclick();
	await page.waitForTimeout(200);
	const n = await page.evaluate(() => window.__sources);
	expect(n).toBeLessThanOrEqual(1);
});
