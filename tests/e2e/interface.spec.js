import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Interface : raccourcis clavier, menus déroulants, aide, thème, projection, réglages de l'oscilloscope.
test.beforeEach(async ({ page }) => {
	await page.goto('/');
});

// Tape une valeur sur l'affichage modifiable (fréquence #fTxt, niveau #aTxt) et valide par Entrée.
async function typeValue(page, id, text) {
	await page.locator(id).click();
	await page.locator('input.valedit').fill(text);
	await page.locator('input.valedit').press('Enter');
}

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
	await page.locator('#wave').selectOption('white');
	await expect(page.locator('#rF')).toHaveText('—');
	await expect(page.locator('#nzNote')).toBeVisible();
	await expect(page.locator('#nzDesc')).toContainText('Bruit blanc');
	await page.keyboard.press('ArrowRight');
	await expect(page.locator('#rF')).toHaveText('—');
	await page.locator('#wave').selectOption('pink');
	await expect(page.locator('#nzDesc')).toContainText('Bruit rose');
	await page.locator('#wave').selectOption('sine');
	await expect(page.locator('#rF')).toHaveText('440 Hz');
});

test('fréquence tapée : décimale acceptée, valeur invalide ignorée', async ({ page }) => {
	await typeValue(page, '#fTxt', '1000,5');
	await expect(page.locator('#rF')).toHaveText('1 kHz');
	await typeValue(page, '#fTxt', '-3');
	await expect(page.locator('#rF')).toHaveText('1 kHz');
	await expect(page.locator('#fTxt')).toHaveText('1 kHz');
});

test('curseur de la base de temps : réglage manuel par défaut, un cran par flèche', async ({
	page
}) => {
	await expect(page.locator('#tbAuto')).not.toBeChecked();
	await expect(page.locator('#vsAuto')).not.toBeChecked();
	await expect(page.locator('#tbTxt')).toHaveText('1 ms / div');
	await expect(page.locator('#vsTxt')).toHaveText('0,5 V / div');
	await page.locator('#tb').focus();
	await page.keyboard.press('ArrowRight');
	await expect(page.locator('#tbTxt')).toHaveText('2 ms / div');
	await expect(page.locator('#rF')).toHaveText('440 Hz');
	await page.locator('#tbAuto').check();
	await expect(page.locator('#tb')).toBeDisabled();
	await expect(page.locator('#tbTxt')).toHaveText('1 ms / div');
});

test('aide : s’ouvre depuis le menu, se ferme avec Échap', async ({ page }) => {
	await page.locator('#menuBtn').click();
	await page.locator('#helpBtn').click();
	await expect(page.locator('#help')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#help')).toBeHidden();
});

test('thème clair par défaut, thème sombre mémorisé après rechargement', async ({ page }) => {
	await expect(page.locator('html')).toHaveClass(/light/);
	await page.locator('#menuBtn').click();
	await page.locator('#thBtn').click();
	await expect(page.locator('html')).not.toHaveClass(/light/);
	await page.reload();
	await expect(page.locator('html')).not.toHaveClass(/light/);
	await page.locator('#menuBtn').click();
	await page.locator('#thBtn').click();
	await page.reload();
	await expect(page.locator('html')).toHaveClass(/light/);
});

test('projection : P entre, Échap sort', async ({ page }) => {
	await page.keyboard.press('p');
	await expect(page.locator('body')).toHaveClass(/proj/);
	await expect(page.locator('#projBtn')).toHaveText(/Quitter/);
	await page.keyboard.press('Escape');
	await expect(page.locator('body')).not.toHaveClass(/proj/);
	await expect(page.locator('#projBtn')).toHaveText(/Projection/);
});

test('oscilloscope : sensibilité manuelle, mémoriser la trace', async ({ page }) => {
	await page.locator('#tbAuto').uncheck();
	await expect(page.locator('#tb')).toBeEnabled();
	await page.locator('#vsAuto').uncheck();
	await expect(page.locator('#vs')).toBeEnabled();
	const before = await page.locator('#vsTxt').textContent();
	await page.locator('#vs').focus();
	await page.keyboard.press('ArrowLeft');
	await expect(page.locator('#vsTxt')).not.toHaveText(before);
});

test('oscilloscope : positions horizontale et verticale, double-clic = retour à 0', async ({
	page
}) => {
	await expect(page.locator('#posXTxt')).toHaveText('0 div');
	await expect(page.locator('#posYTxt')).toHaveText('0 div');
	await page.locator('#posX').focus();
	await page.keyboard.press('ArrowRight');
	await expect(page.locator('#posXTxt')).toHaveText('0,1 div');
	await page.locator('#posY').focus();
	await page.keyboard.press('ArrowLeft');
	await expect(page.locator('#posYTxt')).toHaveText('-0,1 div');
	await page.locator('#posX').dblclick();
	await expect(page.locator('#posXTxt')).toHaveText('0 div');
});

test('spot : désactivé au départ, vitesse en Auto, la trace s’anime', async ({ page }) => {
	await expect(page.locator('input[name="disp"][value="0"]')).toBeChecked();
	await expect(page.locator('#swAuto')).toBeChecked();
	await expect(page.locator('#sw')).toBeDisabled();
	const shot = () => page.locator('#cv').evaluate((c) => c.toDataURL());
	const still = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).toBe(still); // sans spot, l'écran ne bouge pas
	await page.locator('.tgl label').nth(2).click();
	await expect(page.locator('#sw')).toBeDisabled(); // Auto
	const a = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).not.toBe(a);
	await page.locator('#swAuto').uncheck();
	await expect(page.locator('#sw')).toBeEnabled();
	await page.locator('.tgl label').nth(0).click();
	const b = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).toBe(b);
});

test('spot : le mode réel montre une trace continue', async ({ page }) => {
	await page.locator('.tgl label').nth(2).click();
	await page.locator('#swAuto').uncheck();
	await page.locator('#sw').focus();
	await page.keyboard.press('End'); // dernier cran : vitesse réelle
	await expect(page.locator('#swVal')).toHaveText('Réelle');
	const shot = () => page.locator('#cv').evaluate((c) => c.toDataURL());
	const a = await shot();
	await page.waitForTimeout(250);
	expect(await shot()).toBe(a); // balayage trop rapide pour être vu : trace fixe
});

test('tracés mémorisés : 2 au plus avec légende, ✕ en efface un, croix ou bouton pour tout effacer', async ({
	page
}) => {
	const mem = page.locator('#mem'),
		lg = page.locator('#refLg');
	const setF = (f) => typeValue(page, '#fTxt', f);
	await expect(lg).toBeHidden();
	await expect(mem).toHaveText('Mémoriser Tracé (0 / 2)');
	await setF('200');
	await mem.click();
	await setF('400');
	await mem.click();
	await setF('1000');
	await expect(lg.locator('li')).toHaveText(['Tracés✕', '1 kHz (en cours)', '200 Hz✕', '400 Hz✕']);
	await expect(lg.locator('li.s1 i')).toHaveCSS('border-top-style', 'dotted');
	await expect(mem).toHaveText('Effacer les tracés');
	await lg.locator('button[data-s="0"]').click();
	await expect(lg.locator('li')).toHaveCount(3);
	await expect(mem).toHaveText('Mémoriser Tracé (1 / 2)');
	await mem.click(); // reprend la place libérée
	await expect(lg.locator('li.s0')).toContainText('1 kHz');
	await mem.click(); // plein : efface tout
	await expect(lg).toBeHidden();
	await mem.click();
	await lg.locator('button[data-all]').click(); // la croix de l'en-tête efface tout
	await expect(lg).toBeHidden();
	await expect(mem).toHaveText('Mémoriser Tracé (0 / 2)');
});

test('bruit : pas de bouton Mémoriser ; entrer dans Activités vide l’écran', async ({ page }) => {
	await page.locator('#mem').click();
	await expect(page.locator('#refLg')).toBeVisible();
	await page.locator('#wave').selectOption('white');
	await expect(page.locator('#mem')).toBeHidden();
	await page.locator('#wave').selectOption('sine');
	await expect(page.locator('#mem')).toBeVisible();
	await page.locator('#t-act').click();
	await expect(page.locator('#refLg')).toBeHidden();
	await expect(page.locator('#mem')).toHaveText('Mémoriser Tracé (0 / 2)');
});

test('affichage : tracé, spot ou les deux (spot sur le tracé estompé)', async ({ page }) => {
	const shot = () => page.locator('#cv').evaluate((c) => c.toDataURL());
	const full = await shot();
	await page.locator('.tgl label').nth(1).click();
	await expect(page.locator('input[name="disp"][value="1"]')).toBeChecked();
	const a = await shot();
	expect(a).not.toBe(full);
	await page.waitForTimeout(250);
	expect(await shot()).not.toBe(a); // le spot avance au-dessus du tracé estompé
});

test('cases Auto recochées d’après l’état (coches restaurées par le navigateur)', async ({
	page
}) => {
	// Simule Firefox qui restaure au rechargement une case décochée sans prévenir l'application.
	await page.locator('#swAuto').evaluate((e) => (e.checked = false));
	await page.locator('.tgl label').nth(2).click();
	await expect(page.locator('#swAuto')).toBeChecked();
	await expect(page.locator('#sw')).toBeDisabled();
	await page.locator('#swAuto').uncheck();
	await expect(page.locator('#sw')).toBeEnabled();
});

test('valeurs orange : un clic pour taper la fréquence ou le niveau, Entrée ou sortie valide', async ({
	page
}) => {
	await page.locator('#fTxt').click();
	const fIn = page.locator('input.valedit');
	await expect(fIn).toBeFocused();
	await fIn.fill('2k');
	await fIn.press('Enter');
	await expect(page.locator('#fTxt')).toHaveText('2 kHz');
	const fs = await page.locator('#fs').inputValue();

	// Échap annule, un texte non numérique est ignoré
	await page.locator('#fTxt').click();
	await page.locator('input.valedit').fill('500');
	await page.locator('input.valedit').press('Escape');
	await expect(page.locator('#fTxt')).toHaveText('2 kHz');
	await page.locator('#fTxt').click();
	await page.locator('input.valedit').fill('abc');
	await page.locator('input.valedit').press('Enter');
	await expect(page.locator('#fs')).toHaveValue(fs);

	// niveau : validé en quittant le champ, le curseur suit
	const as = await page.locator('#as').inputValue();
	await page.locator('#aTxt').click();
	await page.locator('input.valedit').fill('40');
	await page.locator('input.valedit').blur();
	await expect(page.locator('#aTxt')).toHaveText('≈ 40 dB(A)');
	expect(await page.locator('#as').inputValue()).not.toBe(as);
});

test('changer de signal ne change pas la hauteur du panneau (ni de l’écran)', async ({ page }) => {
	const h = () =>
		page.locator('.panel').evaluate((e) => Math.round(e.getBoundingClientRect().height));
	await page.evaluate(() => document.fonts.ready);
	const ref = await h();
	for (const w of ['triangle', 'white', 'pink', 'brown', 'blue', 'violet', 'grey', 'sine']) {
		await page.locator('#wave').selectOption(w);
		expect(await h(), w).toBe(ref);
	}
});

test('crédits : ? ouvre la fenêtre des licences, Échap la ferme', async ({ page }) => {
	await page.locator('#menuBtn').click();
	await page.locator('#crBtn').click();
	await expect(page.locator('#credits')).toBeVisible();
	await expect(page.locator('#credits')).toContainText('licence MIT');
	await expect(page.locator('#credits')).toContainText('CC BY-NC 4.0');
	await expect(
		page.locator('#credits a[href="https://anukhar.github.io/sonoscope/"]')
	).toBeVisible();
	await expect(
		page.locator('#credits a[href="https://github.com/Anukhar/sonoscope"]')
	).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#credits')).toBeHidden();
	await expect(page.locator('body')).not.toHaveClass(/proj/);
});

test('menu : Échap ouvre puis ferme, ☰ ouvre, Reprendre ferme', async ({ page }) => {
	await expect(page.locator('#menuDlg')).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(page.locator('#menuDlg')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#menuDlg')).toBeHidden();
	await page.locator('#menuBtn').click();
	await expect(page.locator('#menuDlg')).toBeVisible();
	await page.locator('#menuResume').click();
	await expect(page.locator('#menuDlg')).toBeHidden();
});

test('menu : coupe le son à l’ouverture et le reprend à la fermeture', async ({ page }) => {
	await page.keyboard.press(' ');
	await expect(page.locator('#ledTxt')).toHaveText('Son en cours');
	await page.keyboard.press('Escape');
	await expect(page.locator('#ledTxt')).toHaveText('Son arrêté');
	await page.keyboard.press('Escape');
	await expect(page.locator('#ledTxt')).toHaveText('Son en cours');
});

test('menu : un son déjà arrêté le reste à la fermeture', async ({ page }) => {
	await page.keyboard.press('Escape');
	await page.locator('#menuResume').click();
	await expect(page.locator('#ledTxt')).toHaveText('Son arrêté');
});

test('menu : Échap ferme d’abord la fenêtre ouverte (retour au menu), puis le menu ; la projection avant lui', async ({
	page
}) => {
	await page.keyboard.press('p');
	await expect(page.locator('body')).toHaveClass(/proj/);
	await page.keyboard.press('Escape');
	await expect(page.locator('body')).not.toHaveClass(/proj/);
	await expect(page.locator('#menuDlg')).toBeHidden();
	await page.locator('#menuBtn').click();
	await page.locator('#setBtn').click();
	await expect(page.locator('#setDlg')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#setDlg')).toBeHidden();
	await expect(page.locator('#menuDlg')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#menuDlg')).toBeHidden();
});

test('menu : les flèches ne changent pas la fréquence derrière la fenêtre', async ({ page }) => {
	const before = await page.locator('#rF').textContent();
	await page.keyboard.press('Escape');
	await page.keyboard.press('ArrowRight');
	await expect(page.locator('#rF')).toHaveText(before);
});

test('menu : ↑ ↓ passent d’une entrée à l’autre en boucle', async ({ page }) => {
	await page.keyboard.press('Escape');
	await expect(page.locator('#menuResume')).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('#setBtn')).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('ArrowUp');
	await expect(page.locator('#dlBtn')).toBeFocused();
	await page.keyboard.press('Home');
	await expect(page.locator('#menuResume')).toBeFocused();
});

test('menu : la croix est en haut à droite de la fenêtre', async ({ page }) => {
	await page.keyboard.press('Escape');
	const x = await page.locator('#menuX').boundingBox(),
		vw = await page.evaluate(() => innerWidth);
	expect(x.y).toBeLessThan(40);
	expect(vw - (x.x + x.width)).toBeLessThan(40);
});

test('menu : le son reste coupé dans Réglages et reprend à la fermeture du menu', async ({
	page
}) => {
	await page.keyboard.press(' ');
	await expect(page.locator('#ledTxt')).toHaveText('Son en cours');
	await page.keyboard.press('Escape');
	await page.locator('#setBtn').click();
	await expect(page.locator('#ledTxt')).toHaveText('Son arrêté');
	await page.keyboard.press('Escape');
	await expect(page.locator('#setBtn')).toBeFocused();
	await expect(page.locator('#ledTxt')).toHaveText('Son arrêté');
	await page.keyboard.press('Escape');
	await expect(page.locator('#ledTxt')).toHaveText('Son en cours');
});

test('menu : un clic à côté de la colonne ne le ferme pas, la croix le ferme', async ({ page }) => {
	await page.keyboard.press('Escape');
	await page.mouse.click(1100, 400);
	await expect(page.locator('#menuDlg')).toBeVisible();
	await page.locator('#menuX').click();
	await expect(page.locator('#menuDlg')).toBeHidden();
});

test('menu : le bouton est en haut à gauche de la page, loin de Projection', async ({ page }) => {
	const m = await page.locator('#menuBtn').boundingBox(),
		p = await page.locator('#projBtn').boundingBox();
	expect(m.x).toBeLessThan(60);
	expect(p.x - (m.x + m.width)).toBeGreaterThan(300);
});

test('menu : lien vers le code source sur GitHub, atteint au clavier avant Télécharger', async ({
	page
}) => {
	await page.keyboard.press('Escape');
	const link = page.locator('#menuDlg #srcLink');
	await expect(link).toHaveAttribute('href', 'https://github.com/Anukhar/sonoscope');
	await expect(link).toHaveAttribute('target', '_blank');
	await page.locator('#crBtn').focus();
	await page.keyboard.press('ArrowDown');
	await expect(link).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('#dlBtn')).toBeFocused();
});

test('en-tête : auteur affiché sans lien, le lien du site reste dans les crédits', async ({
	page
}) => {
	await expect(page.locator('.head .credit')).toContainText('Conçu par Vivien CAPO');
	await expect(page.locator('.head .credit a')).toHaveCount(0);
	await expect(page.locator('#credits a[href="https://vivien-capo.fr"]')).toHaveCount(1);
});

test('version de package.json affichée à côté de l’accroche, en bas du menu et dans les crédits', async ({
	page
}) => {
	const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
	expect(version).toMatch(/^\d+\.\d+\.\d+$/);
	await expect(page.locator('.tagl .hver')).toHaveText(`v${version}`);
	await page.keyboard.press('Escape');
	await expect(page.locator('#menuDlg .menuver')).toHaveText(`Sonoscope ${version}`);
	await page.locator('#crBtn').click();
	await expect(page.locator('#credits')).toContainText(`Version ${version}`);
});

test('sans sortie audio, le contexte ne reprend jamais : « ⚠ Son indisponible » après 2 s', async ({
	page
}) => {
	await page.addInitScript(() => {
		AudioContext.prototype.resume = () => new Promise(() => {});
		Object.defineProperty(AudioContext.prototype, 'state', { get: () => 'suspended' });
	});
	await page.goto('/');
	await page.locator('#play').click();
	await expect(page.locator('#playAct')).toHaveText('⚠ Son indisponible', { timeout: 5000 });
	await expect(page.locator('#ledTxt')).toHaveText('Son indisponible');
});
