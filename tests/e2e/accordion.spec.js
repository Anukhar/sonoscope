import { test, expect } from '@playwright/test';
import { openActivity } from './helpers.js';

// Accordéon des activités : un volet ouvert à la fois, tags et scores dans le volet, hauteur fixe.
const KEYS = ['freq', 'sob', 'age', 'exp', 'aud'];
const BODY = { freq: 'actFreq', sob: 'actSob', age: 'actAge', exp: 'actExp', aud: 'bsAud' };

const open = (page, k) => openActivity(page, k);

test.beforeEach(async ({ page }) => {
	await page.goto('/');
	await page.locator('#t-act').click();
});

test('au départ : toute la liste est visible, aucune activité n’est ouverte', async ({ page }) => {
	for (const k of KEYS) {
		await expect(page.locator(`#ah-${k}`)).toBeVisible();
		await expect(page.locator(`#ah-${k}`)).toHaveAttribute('aria-expanded', 'false');
		await expect(page.locator(`#${BODY[k]}`)).toBeHidden();
	}
	await expect(page.locator('#actAcc .accg').first()).toBeVisible();
	await expect(page.locator('.accx:visible')).toHaveCount(0);
});

test('la croix referme le volet et réaffiche toutes les activités', async ({ page }) => {
	await open(page, 'freq');
	await expect(page.locator('#ah-sob')).toBeHidden();
	await page.locator('.accx[data-a="freq"]').click();
	await expect(page.locator('#actFreq')).toBeHidden();
	for (const k of KEYS) {
		await expect(page.locator(`#ah-${k}`)).toBeVisible();
		await expect(page.locator(`#ah-${k}`)).toHaveAttribute('aria-expanded', 'false');
	}
	await expect(page.locator('.accx:visible')).toHaveCount(0);
	await openActivity(page, 'sob');
	await expect(page.locator('#actSob')).toBeVisible();
	await expect(page.locator('#ah-freq')).toBeHidden();
	await expect(page.locator('.accx:visible')).toHaveCount(1);
});

test('fermer une activité ne la réinitialise pas', async ({ page }) => {
	await openActivity(page, 'sob');
	await page.locator('#cmdNew').click();
	await page.locator('.accx[data-a="sob"]').click();
	await page.locator('#ah-sob').click();
	await expect(page.locator('#cmdNew')).toBeVisible();
	await expect(page.locator('#actSob')).toBeVisible();
	await expect(page.locator('#sobScore')).toHaveText('0 / 0');
});

test('les en-têtes portent le titre et les tags de matière ; le score est dans le volet', async ({
	page
}) => {
	const heads = {
		freq: ['Calcul de fréquence', ['MSP']],
		sob: ['Son ou bruit ?', ['PSE', 'MSP']],
		age: ["Âge de l'oreille", ['PSE']],
		exp: ['Bruit et santé', ['PSE']],
		aud: ['Audiogramme', ['PSE', 'Bac Pro']]
	};
	for (const k of KEYS) {
		await expect(page.locator(`#ah-${k} .acctt`)).toHaveText(heads[k][0]);
		await expect(page.locator(`#ah-${k} .pill`)).toHaveText(heads[k][1]);
		await expect(page.locator(`#${BODY[k]} .pill`)).toHaveCount(0);
		await expect(page.locator(`#ah-${k} .score`)).toHaveCount(0);
	}
	await expect(page.locator('#p-act')).not.toContainText(/Maths-?sciences/i);
	await openActivity(page, 'sob');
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
	await page.locator('#ah-age').focus();
	await page.keyboard.press('Enter');
	await expect(page.locator('#actAge')).toBeVisible();
	await expect(page.locator('#ah-aud')).toBeHidden();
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
	await openActivity(page, 'exp');
	await expect(page.locator('#spec')).toBeHidden();
	await expect(page.locator('#dbTop .dbscale')).toBeVisible();
	await openActivity(page, 'aud');
	await expect(page.locator('#spec')).toBeVisible();
	await page.locator('#cmdNew').click();
	await expect(page.locator('#fig')).toHaveClass(/aud/);
	await openActivity(page, 'sob');
	await expect(page.locator('#fig')).not.toHaveClass(/aud/);
});

test('panneau de commande : boutons grisés selon l’activité ouverte, ▶ comme l’en-tête', async ({
	page
}) => {
	await page.locator('#t-act').click();
	const state = async () =>
		Object.fromEntries(
			await Promise.all(
				['cmdNew', 'cmdEye', 'cmdFinish', 'cmdReset'].map(async (id) => [
					id,
					await page.locator('#' + id).isEnabled()
				])
			)
		);
	// aucune activité ouverte : tout est grisé, ▶ reste actif
	expect(await state()).toEqual({
		cmdNew: false,
		cmdEye: false,
		cmdFinish: false,
		cmdReset: false
	});
	await expect(page.locator('#cmdPlay')).toBeEnabled();
	await openActivity(page, 'lim');
	expect(await state()).toEqual({ cmdNew: false, cmdEye: false, cmdFinish: true, cmdReset: true });
	await openActivity(page, 'sob');
	// œil grisé tant qu'aucune question n'attend sa réponse
	expect(await state()).toEqual({ cmdNew: true, cmdEye: false, cmdFinish: true, cmdReset: true });
	await page.locator('#cmdNew').click();
	await expect(page.locator('#cmdEye')).toBeEnabled();
	await page.locator('.accx[data-a="sob"]').click();
	expect(await state()).toEqual({
		cmdNew: false,
		cmdEye: false,
		cmdFinish: false,
		cmdReset: false
	});
	// ▶ du panneau = bouton de l'en-tête
	await expect(page.locator('#cmdPlay')).toHaveAttribute('aria-pressed', 'true');
	await page.locator('#cmdPlay').click();
	await expect(page.locator('#led')).not.toHaveClass(/on/);
	await expect(page.locator('#cmdPlay')).toHaveAttribute('aria-pressed', 'false');
});
