import { test, expect } from '@playwright/test';

// Accordéon des activités : un volet ouvert à la fois, tags et scores dans le volet, hauteur fixe.
const KEYS = ['freq', 'sob', 'age', 'exp', 'aud'];
const BODY = { freq: 'actFreq', sob: 'actSob', age: 'actAge', exp: 'actExp', aud: 'bsAud' };

const open = (page, k) => page.locator(`#ah-${k}`).click({ force: true });

test.beforeEach(async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
	await page.locator('#t-act').click();
});

test('au départ : Calcul de fréquence est ouvert, les autres sont fermés', async ({ page }) => {
	for (const k of KEYS) {
		await expect(page.locator(`#ah-${k}`)).toHaveAttribute('aria-expanded', String(k === 'freq'));
		if (k === 'freq') await expect(page.locator(`#${BODY[k]}`)).toBeVisible();
		else await expect(page.locator(`#${BODY[k]}`)).toBeHidden();
	}
});

test('un seul volet ouvert : ouvrir un volet ferme l’autre', async ({ page }) => {
	await page.locator('#ah-sob').click();
	await expect(page.locator('#actFreq')).toBeHidden();
	await expect(page.locator('#actSob')).toBeVisible();
	await expect(page.locator('#ah-freq')).toHaveAttribute('aria-expanded', 'false');
	await expect(page.locator('#ah-sob')).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('#ah-sob')).toHaveAttribute('aria-disabled', 'true');
	await expect(page.locator('#ah-freq')).not.toHaveAttribute('aria-disabled', 'true');
});

test('le volet ouvert ne se referme pas : il y en a toujours un', async ({ page }) => {
	await open(page, 'freq');
	await expect(page.locator('#actFreq')).toBeVisible();
	await expect(page.locator('#ah-freq')).toHaveAttribute('aria-expanded', 'true');
});

test('les en-têtes ne contiennent que le titre ; tags et scores sont dans le volet', async ({
	page
}) => {
	const titles = {
		freq: 'Calcul de fréquence',
		sob: 'Son ou bruit ?',
		age: "Âge de l'oreille",
		exp: 'Bruit et santé',
		aud: 'Audiogramme'
	};
	for (const k of KEYS) {
		await expect(page.locator(`#ah-${k}`)).toHaveText(titles[k]);
		await expect(page.locator(`#ah-${k} .pill`)).toHaveCount(0);
		await expect(page.locator(`#ah-${k} .score`)).toHaveCount(0);
	}
	// tags dans le volet (MSP, et non « Maths-sciences »)
	await expect(page.locator('#actFreq .pill')).toHaveText(['MSP']);
	await expect(page.locator('#actSob .pill')).toHaveText(['PSE', 'MSP']);
	await expect(page.locator('#actAge .pill')).toHaveText(['PSE']);
	await expect(page.locator('#actExp .pill')).toHaveText(['PSE']);
	await expect(page.locator('#bsAud .pill')).toHaveText(['PSE', 'Bac Pro']);
	await expect(page.locator('#p-act')).not.toContainText(/Maths-?sciences/i);
	// score dans le volet de « Son ou bruit ? »
	await page.locator('#ah-sob').click();
	await expect(page.locator('#actSob .score')).toBeVisible();
	await expect(page.locator('#sobScore')).toHaveText('0 / 0');
});

test('la hauteur du panneau ne change pas d’un volet à l’autre', async ({ page }) => {
	const height = () =>
		page.locator('.panel').evaluate((e) => Math.round(e.getBoundingClientRect().height));
	const h0 = await height();
	for (const k of KEYS) {
		await open(page, k);
		expect(await height(), `volet ${k}`).toBe(h0);
	}
});

test('chaque volet ouvert tient entièrement dans la liste (sans défiler)', async ({ page }) => {
	for (const k of KEYS) {
		await open(page, k);
		const fits = await page.evaluate(() => {
			const acc = document.getElementById('actAcc');
			const item = document.querySelector('#actAcc .item.open');
			return item.offsetHeight <= acc.clientHeight;
		});
		expect(fits, `volet ${k}`).toBe(true);
	}
});

test('clavier : flèches, Début et Fin passent d’un en-tête à l’autre', async ({ page }) => {
	await page.locator('#ah-freq').focus();
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('#ah-sob')).toBeFocused();
	await page.keyboard.press('End');
	await expect(page.locator('#ah-aud')).toBeFocused();
	await page.keyboard.press('ArrowDown'); // boucle sur le premier
	await expect(page.locator('#ah-freq')).toBeFocused();
	await page.keyboard.press('ArrowUp'); // boucle sur le dernier
	await expect(page.locator('#ah-aud')).toBeFocused();
	await page.keyboard.press('Home');
	await expect(page.locator('#ah-freq')).toBeFocused();
	await page.keyboard.press('Enter'); // activer l'en-tête sans l'ouvrir : déjà ouvert
	await expect(page.locator('#actFreq')).toBeVisible();
	await page.locator('#ah-age').focus();
	await page.keyboard.press('Enter');
	await expect(page.locator('#actAge')).toBeVisible();
});

test('les flèches ↑ ↓ des en-têtes ne changent pas l’intensité du son', async ({ page }) => {
	await page.locator('#ah-freq').focus();
	const before = await page.locator('#as').inputValue();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('ArrowDown');
	expect(await page.locator('#as').inputValue()).toBe(before);
});

test('Bruit et santé remplace le spectre par l’échelle ; Audiogramme remplace l’écran', async ({
	page
}) => {
	await expect(page.locator('#spec')).toBeVisible();
	await page.locator('#ah-exp').click();
	await expect(page.locator('#spec')).toBeHidden();
	await expect(page.locator('#dbTop .dbscale')).toBeVisible();
	await page.locator('#ah-aud').click();
	await expect(page.locator('#spec')).toBeVisible();
	await page.locator('#audNew').click();
	await expect(page.locator('#fig')).toHaveClass(/aud/);
	await page.locator('#ah-sob').click();
	await expect(page.locator('#fig')).not.toHaveClass(/aud/);
});

test('niveau CAP : Audiogramme masqué ; s’il était ouvert, on passe à Bruit et santé', async ({
	page
}) => {
	await page.locator('#ah-aud').click();
	await page.locator('[data-lvl="cap"]').first().click();
	await expect(page.locator('#ah-aud')).toBeHidden();
	await expect(page.locator('#ah-exp')).toHaveAttribute('aria-expanded', 'true');
	await page.locator('#ah-freq').focus();
	await page.keyboard.press('End'); // le dernier en-tête visible est « Bruit et santé »
	await expect(page.locator('#ah-exp')).toBeFocused();
});
