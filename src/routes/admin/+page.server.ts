import { listSampleAlbums, type AlbumCard } from '#lib/features/albums/index.ts';
import { getDatabase } from '#lib/server/db/database.ts';
import { listAlbums } from '#lib/server/repositories/album.repository.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = getDatabase();
	const albums: readonly AlbumCard[] = db ? await listAlbums(db) : [];
	// Local dev with an empty database shows the sample albums (read-only) so the page isn't blank.
	const samples = import.meta.env.DEV && albums.length === 0;
	return { albums: samples ? listSampleAlbums() : albums, samples };
};
