import { describe, expect, it } from 'vitest';
import { uploadMetaSchema } from '#lib/features/upload/schemas/upload.schema.ts';

const valid = { title: ' First snow ', width: 6000, height: 4000, originalType: 'image/jpeg' };

describe('uploadMetaSchema', () => {
	it('accepts a photo with camera settings and trims the title', () => {
		const meta = uploadMetaSchema.parse({
			...valid,
			exif: { camera: 'X100V', aperture: 5.6, iso: 160, takenAt: '2026-11-12T08:10:00Z' }
		});
		expect(meta.title).toBe('First snow');
		expect(meta.exif).toMatchObject({ camera: 'X100V', aperture: 5.6, iso: 160 });
		expect(meta.exif.takenAt).toBeInstanceOf(Date);
	});

	it('defaults to an untitled photo with no camera settings', () => {
		const meta = uploadMetaSchema.parse({ width: 10, height: 10, originalType: 'image/png' });
		expect(meta).toMatchObject({ title: '', exif: {} });
	});

	it('rejects a title over 120 characters', () => {
		expect(uploadMetaSchema.safeParse({ ...valid, title: 'x'.repeat(121) }).success).toBe(false);
	});

	it('rejects junk camera settings and unsupported file types', () => {
		expect(uploadMetaSchema.safeParse({ ...valid, exif: { iso: -5 } }).success).toBe(false);
		expect(uploadMetaSchema.safeParse({ ...valid, originalType: 'image/heic' }).success).toBe(
			false
		);
	});
});
