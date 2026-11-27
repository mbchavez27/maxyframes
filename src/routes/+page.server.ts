import type { PhotoCard } from '#lib/features/photos/index.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	// TODO: photo.repository listPublishedPhotos({ limit }) → PhotoCard[]
	const selectedPhotos: readonly PhotoCard[] = [];
	return { selectedPhotos };
};
