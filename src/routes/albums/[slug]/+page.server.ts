import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	// TODO: album.repository findAlbumBySlug(params.slug), error(404) when missing
	return {};
};
