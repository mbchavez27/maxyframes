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

test('admin rejects requests without an Access token', async ({ request }) => {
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

test('admin rejects a forged Access token', async ({ request }) => {
	const response = await request.get('/admin', {
		headers: { 'cf-access-jwt-assertion': 'eyJhbGciOiJSUzI1NiJ9.eyJlbWFpbCI6Im1lQGV2aWwifQ.c2ln' }
	});

	expect([403, 503]).toContain(response.status());
});

test('photo uploads are rejected without an Access token', async ({ request }) => {
	const response = await request.post('/api/admin/albums/any/photos', {
		multipart: { meta: '{}' },
		headers: { origin: 'http://localhost:4173' }
	});

	expect(response.status()).toBe(403);
});

test('original photo files are never served', async ({ request }) => {
	const response = await request.get('/images/originals/anything.webp');

	expect(response.status()).toBe(404);
});
