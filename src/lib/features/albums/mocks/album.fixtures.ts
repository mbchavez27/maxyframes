import { sampleAlbumPhotos } from '#lib/features/photos/index.ts';
import type { AlbumCard, AlbumDetail } from '../schemas/album.schema';

/** An album page with sensible defaults; override only what the test or story cares about. */
export function buildAlbumDetail(overrides: Partial<AlbumDetail> = {}): AlbumDetail {
	return {
		id: 'sample-album',
		slug: 'sample-album',
		title: 'Sample album',
		description: 'A handful of photos taken on one walk.',
		photos: [],
		...overrides
	};
}

const sampleAlbums: readonly AlbumDetail[] = [
	buildAlbumDetail({
		id: 'album-1',
		slug: 'winter-walks',
		title: 'Winter Walks',
		description: 'Cold mornings, quiet shores and a few late nights out.',
		photos: sampleAlbumPhotos('winter-walks')
	}),
	buildAlbumDetail({
		id: 'album-2',
		slug: 'everyday',
		title: 'Everyday',
		description: 'Small things around the house and the street outside.',
		photos: sampleAlbumPhotos('everyday')
	})
];

/** Placeholder album for local development until the album repository exists. */
export function findSampleAlbum(slug: string): AlbumDetail | undefined {
	return sampleAlbums.find((album) => album.slug === slug);
}

/** Placeholder album list for the CMS in local development until the album repository exists. */
export function listSampleAlbums(): readonly AlbumCard[] {
	return sampleAlbums.map((album) => ({
		id: album.id,
		slug: album.slug,
		title: album.title,
		photoCount: album.photos.length,
		coverSrc: album.photos[0]?.src
	}));
}
