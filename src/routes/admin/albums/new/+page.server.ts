import { fail, redirect } from '@sveltejs/kit';
import { albumFormSchema } from '#lib/features/albums/index.ts';
import { getDatabase } from '#lib/server/db/database.ts';
import { createAlbum } from '#lib/server/repositories/album.repository.ts';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const values = Object.fromEntries(await request.formData());
		const parsed = albumFormSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, { values, error: parsed.error.issues[0]?.message ?? 'Invalid album' });
		}

		const db = getDatabase();
		if (!db) return fail(503, { values, error: 'Database is not configured' });

		const id = await createAlbum(db, parsed.data);
		redirect(303, `/admin/albums/${id}`);
	}
};
