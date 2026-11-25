// Ouvre une activité de l'accordéon : si la liste est réduite au volet ouvert, on le referme d'abord.
export async function openActivity(page, key) {
	const head = page.locator(`#ah-${key}`);
	if (!(await head.isVisible())) await page.locator('.accx:visible').click();
	await head.click();
}
