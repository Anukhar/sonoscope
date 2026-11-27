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
