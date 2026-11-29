import { error, fail } from '@sveltejs/kit';
import { z } from 'zod';
import { albumFormSchema } from '#lib/features/albums/index.ts';
import { photoDetailsFormSchema } from '#lib/features/upload/index.ts';
import { getDatabase } from '#lib/server/db/database.ts';
import { findAlbumById, updateAlbum } from '#lib/server/repositories/album.repository.ts';
import {
	deletePhoto,
	renamePhoto,
	updatePhotoDetails
} from '#lib/server/repositories/photo.repository.ts';
import { deletePhotoObjects, photoBucket } from '#lib/server/storage/originals.storage.ts';
import type { Actions, PageServerLoad } from './$types';

const renameSchema = z.object({
	photoId: z.string().min(1),
	title: z.string().trim().max(120)
});
const deleteSchema = z.object({ photoId: z.string().min(1) });

function database() {
	const db = getDatabase();
	if (!db) error(503, 'Database is not configured');
	return db;
}

export const load: PageServerLoad = async ({ params }) => {
	const album = await findAlbumById(database(), params.id);
	if (!album) error(404, 'Album not found');
	return { album };
};

export const actions: Actions = {
	update: async ({ params, request }) => {
		const values = Object.fromEntries(await request.formData());
		const parsed = albumFormSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid album' });
		}
		if (!(await updateAlbum(database(), params.id, parsed.data))) error(404, 'Album not found');
		return { saved: true };
	},

	renamePhoto: async ({ request }) => {
		const parsed = renameSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { error: 'Invalid title' });
		if (!(await renamePhoto(database(), parsed.data.photoId, parsed.data.title))) {
			return fail(404, { error: 'Photo not found' });
		}
		return { renamed: parsed.data.photoId };
	},

	updatePhotoDetails: async ({ request }) => {
		const parsed = photoDetailsFormSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid details' });
		}
		const { photoId, title, ...exif } = parsed.data;
		if (!(await updatePhotoDetails(database(), photoId, { title, exif }))) {
			return fail(404, { error: 'Photo not found' });
		}
		return { detailsSaved: photoId };
	},

	deletePhoto: async ({ request }) => {
		const parsed = deleteSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { error: 'Invalid photo' });

		const r2Key = await deletePhoto(database(), parsed.data.photoId);
		if (!r2Key) return fail(404, { error: 'Photo not found' });

		const bucket = photoBucket();
		if (bucket) await deletePhotoObjects(bucket, parsed.data.photoId, r2Key);
		return { deleted: parsed.data.photoId };
	}
};
