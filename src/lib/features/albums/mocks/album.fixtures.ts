import { sampleAlbumPhotos } from '#lib/features/photos/index.ts';
import type { AlbumDetail } from '../schemas/album.schema';

/** An album page with sensible defaults; override only what the test or story cares about. */
export function buildAlbumDetail(overrides: Partial<AlbumDetail> = {}): AlbumDetail {
	return {
		slug: 'sample-album',
		title: 'Sample album',
		description: 'A handful of photos taken on one walk.',
		photos: [],
		...overrides
	};
}

const sampleAlbums: readonly AlbumDetail[] = [
	buildAlbumDetail({
		slug: 'winter-walks',
		title: 'Winter Walks',
		description: 'Cold mornings, quiet shores and a few late nights out.',
		photos: sampleAlbumPhotos('winter-walks')
	}),
	buildAlbumDetail({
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
