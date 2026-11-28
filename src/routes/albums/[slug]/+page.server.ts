import { error } from '@sveltejs/kit';
import { findSampleAlbum } from '#lib/features/albums/index.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	// TODO: album.repository findAlbumBySlug(params.slug) → AlbumDetail
	// Until the repository exists, serve placeholder albums in local dev only.
	const album = import.meta.env.DEV ? findSampleAlbum(params.slug) : undefined;
	if (!album) error(404, 'Album not found');
	return { album };
};
