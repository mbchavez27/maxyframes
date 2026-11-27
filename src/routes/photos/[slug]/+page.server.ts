import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	// TODO: photo.repository findPhotoBySlug(params.slug), error(404) when missing
	return {};
};
