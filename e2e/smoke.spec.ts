import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home page renders the frame and one h1', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByRole('link', { name: 'maxyframes', exact: true }).first()).toBeVisible();
	await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});

test('home page has no detectable accessibility violations', async ({ page }) => {
	await page.goto('/');

	const results = await new AxeBuilder({ page }).analyze();
	expect(results.violations).toEqual([]);
});

test('admin is closed until Cloudflare Access verification exists', async ({ request }) => {
	const response = await request.get('/admin/instagram');

	expect(response.status()).toBe(403);
});

test('an unknown album returns 404', async ({ request }) => {
	const response = await request.get('/albums/does-not-exist');

	expect(response.status()).toBe(404);
});
