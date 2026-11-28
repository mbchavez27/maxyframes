import { samplePhotoCards, type PhotoCard } from '#lib/features/photos/index.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	// TODO: photo.repository listPublishedPhotos({ limit }) → PhotoCard[]
	const published: readonly PhotoCard[] = [];
	// Until uploads exist, show placeholder photos in local dev so the wall can be designed.
	const photos = published.length === 0 && import.meta.env.DEV ? samplePhotoCards : published;
	return { photos };
};
