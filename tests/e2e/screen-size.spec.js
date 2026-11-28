import { test, expect } from '@playwright/test';

// Écran de l'oscilloscope : format 10 × 8 d'un vrai appareil (carreaux carrés), jamais écrasé.
const SIZES = [
	[1920, 1080],
	[1024, 768],
	[390, 844]
];

for (const proj of [false, true]) {
	for (const [width, height] of SIZES) {
		test(`écran 10 × 8 à carreaux carrés : ${width}×${height}${proj ? ', projection' : ''}`, async ({
			page
		}) => {
			await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
			await page.setViewportSize({ width, height });
			await page.goto('/');
			if (proj) await page.locator('#projBtn').click();
			const r = await page.locator('#fig').boundingBox();
			const ratio = r.width / 10 / (r.height / 8);
			expect(ratio).toBeGreaterThan(0.98);
			expect(ratio).toBeLessThan(1.02);
			expect(r.width).toBeGreaterThanOrEqual(proj ? 150 : 250);
		});
	}
}

// Fréquences à gauche de l'écran, intensités à droite (au-delà de 1180 px), en échelles verticales : grave et silence
// en haut, à 10 px de la façade. Écran plus grand qu'avec la rangée du dessous (668 px de large en 1920×950).
test('fréquences à gauche, intensités à droite, en échelles verticales autour de l’écran agrandi', async ({
	page
}) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.setViewportSize({ width: 1920, height: 950 });
	await page.goto('/');
	const fig = await page.locator('#fig').boundingBox();
	expect(fig.width).toBeGreaterThanOrEqual(700);
	const bezel = await page.locator('#bezel').boundingBox();
	// boutons d'une colonne, de haut en bas : chacun sous le précédent
	const column = async (locator, count, left) => {
		await expect(locator).toHaveCount(count);
		let above = -Infinity;
		for (let i = 0; i < count; i++) {
			const b = await locator.nth(i).boundingBox();
			if (left) expect(bezel.x - (b.x + b.width)).toBeCloseTo(10, 0);
			else expect(b.x - (bezel.x + bezel.width)).toBeCloseTo(10, 0);
			expect(b.y).toBeGreaterThanOrEqual(bezel.y - 1);
			expect(b.y + b.height).toBeLessThanOrEqual(bezel.y + bezel.height + 1);
			expect(b.y).toBeGreaterThan(above);
			above = b.y;
		}
	};
	await column(page.locator('#presets button'), 6, true);
	await column(page.locator('#lvlPresets button'), 6, false);
	// les deux colonnes sont alignées rangée par rangée, à partir du premier bouton
	for (let i = 0; i < 6; i++) {
		const f = await page.locator('#presets button').nth(i).boundingBox(),
			l = await page.locator('#lvlPresets button').nth(i).boundingBox();
		expect(Math.abs(f.y - l.y)).toBeLessThanOrEqual(1);
	}
	await page.locator('#presets button[data-f="20000"]').click();
	await expect(page.locator('#fTxt')).toHaveText(/20/);
	await expect(page.locator('#wave')).toBeVisible();
});

// La largeur de la page suit la hauteur de la fenêtre (constantes 359 et 662 px dans layout.css) : sans bande vide
// sur les côtés. Si cet écart grandit, l'en-tête, les mesures ou le spectre ont changé de hauteur : ajuster 359 px.
test('pas de bande vide entre les boutons et le bord du panneau de l’écran', async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	for (const height of [950, 1080]) {
		await page.setViewportSize({ width: 1920, height });
		await page.goto('/');
		const scope = await page.locator('#scope').boundingBox();
		const left = await page.locator('#presets button').first().boundingBox();
		const right = await page.locator('#lvlPresets button').last().boundingBox();
		expect(left.x - scope.x).toBeLessThanOrEqual(20);
		expect(scope.x + scope.width - (right.x + right.width)).toBeLessThanOrEqual(20);
	}
});

test('niveaux de référence : bulle sur l’écran, Silence, 60 dB, seuils du Code du travail 🔒 hors de portée', async ({
	page
}) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
	const lvl = (name) => page.locator('#lvlPresets').getByRole('button', { name });
	const tip = page.locator('#lvlTip');
	// 60 dB(A) au départ, sans clic : bouton non enfoncé (comme les fréquences de référence)
	await expect(page.locator('#aTxt')).toHaveText(/60/);
	await expect(lvl('60 dB')).toHaveAttribute('aria-pressed', 'false');
	await lvl('60 dB').click();
	await expect(page.locator('#aTxt')).toHaveText(/60/);
	await expect(lvl('60 dB')).toHaveAttribute('aria-pressed', 'true');
	await expect(tip).toBeVisible();
	await expect(tip).toContainText('conversation');
	await page.locator('#lvlTipX').click();
	await expect(tip).toBeHidden();
	// niveau changé au curseur : plus aucun bouton enfoncé
	await page.locator('#as').press('ArrowRight');
	await expect(page.locator('#lvlPresets button[aria-pressed="true"]')).toHaveCount(0);
	await lvl('Silence').click();
	await expect(lvl('Silence')).toHaveAttribute('aria-pressed', 'true');
	await expect(lvl('60 dB')).toHaveAttribute('aria-pressed', 'false');
	// un bouton de fréquence ferme la bulle
	await page.locator('#presets button[data-f="4000"]').click();
	await expect(tip).toBeHidden();
	// sans calibration, le niveau est une estimation : « ≈ » devant la valeur
	await expect(lvl('60 dB')).toHaveText('≈ 60 dB');
	// sans calibration, 100 % = 70 dB(A) à 1 kHz : 80, 85 et 87 dB(A) sont hors de portée (🔒)
	for (const name of ['80 dB', '85 dB', '87 dB']) {
		await expect(lvl(name)).toHaveText(`🔒 ${name}`);
		await expect(lvl(name)).toHaveAttribute('title', /Code du travail[\s\S]*\nHors de portée/);
	}
	await lvl('85 dB').click();
	await expect(page.locator('#aTxt')).toHaveText('Silence');
	await expect(tip).toContainText('Hors de portée');
	await page.locator('#lvlTipCal').click();
	await expect(page.locator('#calDlg')).toBeVisible();
});

test('mode élève : « Masquer T et f » remplace la période et la fréquence par « ? »', async ({
	page
}) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.goto('/');
	await expect(page.locator('#rF')).toHaveText(/440/);
	await page.locator('#measBtn').click();
	await expect(page.locator('#measBtn')).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('#rT')).toHaveText('?');
	await expect(page.locator('#rF')).toHaveText('?');
	await expect(page.locator('#fTxt')).toHaveText('?');
	await expect(page.locator('#specM')).toBeHidden();
	await page.locator('#measBtn').click();
	await expect(page.locator('#rF')).toHaveText(/440/);
});

test('⚙ Réglages : couper les bruits, volume, durée de la bulle, choix mémorisés et réglages par défaut', async ({
	page
}) => {
	await page.goto('/');
	await page.locator('#menuBtn').click();
	await page.locator('#setBtn').click();
	await expect(page.locator('#setDlg')).toBeVisible();
	await expect(page.locator('#sSnd')).toBeChecked();
	await page.locator('#sSnd').uncheck();
	await expect(page.locator('#sSndKinds')).toHaveAttribute('disabled', '');
	await expect(page.locator('#sTipTxt')).toHaveText('10 s');
	await page.locator('#sTip').fill('4');
	await expect(page.locator('#sTipTxt')).toHaveText('4 s');
	await page.keyboard.press('Escape');
	await expect(page.locator('#setDlg')).toBeHidden();
	await page.reload();
	await page.locator('#menuBtn').click();
	await page.locator('#setBtn').click();
	await expect(page.locator('#sSnd')).not.toBeChecked();
	await expect(page.locator('#sTipTxt')).toHaveText('4 s');
	await page.locator('#sReset').click();
	await expect(page.locator('#sSnd')).toBeChecked();
	await expect(page.locator('#sTipTxt')).toHaveText('10 s');
	await expect(page.locator('#sVolTxt')).toHaveText('40 %');
});

test('choisir un bruit masque les fréquences de référence sans changer la taille de l’écran', async ({
	page
}) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	for (const width of [1920, 1024]) {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/');
		const ref = await page.locator('#fig').boundingBox();
		await page.locator('#wave').selectOption('white');
		await expect(page.locator('#presets button').first()).toBeHidden();
		expect(await page.locator('#fig').boundingBox()).toEqual(ref);
	}
});

test('l’écran garde sa taille : onglet Activités, fréquence cachée, Bruit et santé', async ({
	page
}) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.setViewportSize({ width: 1920, height: 950 });
	await page.goto('/');
	const size = async () => {
		const r = await page.locator('#fig').boundingBox();
		return [Math.round(r.width), Math.round(r.height)];
	};
	const ref = await size();
	await page.locator('#t-act').click();
	expect(await size()).toEqual(ref);
	await page
		.getByRole('button', { name: /Bruit et santé/ })
		.first()
		.click();
	await expect(page.locator('#dbTop .dbscale')).toBeVisible();
	expect(await size()).toEqual(ref);
});

// En projection, le bandeau du haut colle à son contenu (plus de bande vide sous le spectre) et garde
// la même hauteur pour le spectre et l'échelle des niveaux.
for (const [width, height] of [
	[1180, 820],
	[1366, 650]
]) {
	test(`projection ${width}×${height} : bandeau du spectre sans marge basse excessive`, async ({
		page
	}) => {
		await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
		await page.setViewportSize({ width, height });
		await page.goto('/');
		await page.locator('#projBtn').click();
		const gap = () =>
			page.evaluate(() => {
				const top = document.querySelector('#dbTop');
				const inner = [...top.children].filter(
					(e) => e.getBoundingClientRect().height > 0 && !e.classList.contains('frise')
				);
				const bottom = Math.max(...inner.map((e) => e.getBoundingClientRect().bottom));
				const r = top.getBoundingClientRect();
				return { h: Math.round(r.height), empty: Math.round(r.bottom - bottom) };
			});
		const spec = await gap();
		expect(spec.empty).toBeLessThanOrEqual(12);
		// Écart régulier (--projg) entre la frise et l'écran, comme entre l'écran et le panneau.
		const below = await page.evaluate(
			() =>
				document.querySelector('.bench > .scope').getBoundingClientRect().top -
				document.querySelector('#dbTop').getBoundingClientRect().bottom
		);
		expect(Math.round(below)).toBe(12);
		await page.locator('#t-act').click();
		await page
			.getByRole('button', { name: /Bruit et santé/ })
			.first()
			.click();
		await expect(page.locator('#dbTop .dbscale')).toBeVisible();
		expect((await gap()).h).toBe(spec.h);
	});
}

// Panneau de droite à la hauteur du cadre de l'écran, sans défilement en 1920 × 1080, sur les deux onglets.
test('panneau de droite : hauteur du cadre de l’écran, sans défilement en 1920×1080', async ({
	page
}) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('/');
	const panel = page.locator('.bench > .panel');
	const overflow = () => panel.evaluate((e) => e.scrollHeight - e.clientHeight);
	const p = await panel.boundingBox(),
		sc = await page.locator('.bench > .scope').boundingBox();
	expect(Math.abs(p.y - sc.y)).toBeLessThanOrEqual(1);
	expect(Math.abs(p.height - sc.height)).toBeLessThanOrEqual(1);
	expect(await overflow()).toBeLessThanOrEqual(1);
	await page.locator('#t-act').click();
	expect(await overflow()).toBeLessThanOrEqual(1);
});
