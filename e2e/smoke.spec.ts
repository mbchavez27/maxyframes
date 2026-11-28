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

test('voting on a photo outside any album is rejected', async ({ request }) => {
	const response = await request.post('/albums/does-not-exist?/vote', {
		form: { photoId: 'nope', vote: '1' },
		headers: { origin: 'http://localhost:4173', accept: 'application/json' }
	});

	expect(response.status()).toBe(404);
});
