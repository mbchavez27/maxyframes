import { listSampleAlbums, type AlbumCard } from '#lib/features/albums/index.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	// TODO: album.repository listAlbums() → AlbumCard[]
	// Until the repository exists, list placeholder albums in local dev only.
	const albums: readonly AlbumCard[] = import.meta.env.DEV ? listSampleAlbums() : [];
	return { albums };
};
