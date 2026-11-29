import { samplePhotoCards, type PhotoCard } from '#lib/features/photos/index.ts';
import { getDatabase } from '#lib/server/db/database.ts';
import { listPublishedPhotos } from '#lib/server/repositories/photo.repository.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = getDatabase();
	const published: readonly PhotoCard[] = db ? await listPublishedPhotos(db) : [];
	// Local dev with an empty database shows placeholder photos so the wall can be designed.
	const photos = published.length === 0 && import.meta.env.DEV ? samplePhotoCards : published;
	return { photos };
};
