import { error, json } from '@sveltejs/kit';
import { uploadMetaSchema } from '#lib/features/upload/index.ts';
import { getDatabase } from '#lib/server/db/database.ts';
import { findAlbumById } from '#lib/server/repositories/album.repository.ts';
import { insertPhoto, toAlbumPhoto } from '#lib/server/repositories/photo.repository.ts';
import {
	deletePhotoObjects,
	photoBucket,
	putPhotoObjects
} from '#lib/server/storage/originals.storage.ts';
import type { RequestHandler } from './$types';

const MB = 1024 * 1024;
const MAX_ORIGINAL = 60 * MB;
const MAX_SIZED = 5 * MB;

function fileField(form: FormData, name: string, maxBytes: number): File {
	const value = form.get(name);
	if (!(value instanceof File) || value.size === 0) error(400, `Missing ${name}`);
	if (value.size > maxBytes) error(413, `${name} is too large`);
	return value;
}

/**
 * Add one photo to an album. The browser sends the original plus the display and thumb WebPs it
 * made, and a `meta` JSON part (title, size, camera settings). Behind Cloudflare Access via
 * hooks.server.ts; re-checked here.
 */
export const POST: RequestHandler = async ({ params, request, locals }) => {
	if (!locals.admin) error(403, 'Forbidden');

	const db = getDatabase();
	const bucket = photoBucket();
	if (!db || !bucket) error(503, 'Storage is not configured');

	const form = await request.formData();
	const metaField = form.get('meta');
	if (typeof metaField !== 'string') error(400, 'Invalid meta');
	let metaJson: unknown;
	try {
		metaJson = JSON.parse(metaField);
	} catch {
		error(400, 'Invalid meta');
	}
	const parsed = uploadMetaSchema.safeParse(metaJson);
	if (!parsed.success) error(400, 'Invalid meta');
	const meta = parsed.data;

	const original = fileField(form, 'original', MAX_ORIGINAL);
	const display = fileField(form, 'display', MAX_SIZED);
	const thumb = fileField(form, 'thumb', MAX_SIZED);
	if (original.type !== meta.originalType) error(400, 'Original type mismatch');
	if (display.type !== 'image/webp' || thumb.type !== 'image/webp') error(400, 'Expected WebP');

	if (!(await findAlbumById(db, params.id))) error(404, 'Album not found');

	const photoId = crypto.randomUUID();
	const r2Key = await putPhotoObjects(bucket, photoId, {
		original,
		originalType: meta.originalType,
		display,
		thumb
	});

	try {
		const row = await insertPhoto(db, {
			id: photoId,
			albumId: params.id,
			title: meta.title,
			width: meta.width,
			height: meta.height,
			r2Key,
			exif: meta.exif
		});
		return json(toAlbumPhoto(row), { status: 201 });
	} catch (cause) {
		// Don't leave files behind for a photo that never made it into the database.
		await deletePhotoObjects(bucket, photoId, r2Key);
		throw cause;
	}
};
