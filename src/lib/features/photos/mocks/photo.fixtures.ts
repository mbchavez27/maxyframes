import type { Exif } from '../domain/exif.domain';
import type { AlbumPhoto, PhotoCard } from '../schemas/photo.schema';

/** A gallery card with sensible defaults; override only what the test or story cares about. */
export function buildPhotoCard(overrides: Partial<PhotoCard> = {}): PhotoCard {
	return {
		id: 'photo-1',
		slug: 'sample-photo',
		title: 'Sample photo',
		width: 1200,
		height: 800,
		src: 'https://picsum.photos/seed/maxyframes/1200/800',
		...overrides
	};
}

/** An album row with sensible defaults; override only what the test or story cares about. */
export function buildAlbumPhoto(overrides: Partial<AlbumPhoto> = {}): AlbumPhoto {
	return {
		id: 'photo-1',
		slug: 'sample-photo',
		title: 'Sample photo',
		width: 1200,
		height: 800,
		src: 'https://picsum.photos/seed/maxyframes/1200/800',
		thumbSrc: 'https://picsum.photos/seed/maxyframes/1200/800',
		exif: {},
		...overrides
	};
}

type SamplePhoto = {
	readonly albumSlug: string;
	readonly title: string;
	readonly width: number;
	readonly height: number;
	readonly exif: Exif;
};

const fullExif = (
	takenAt: string,
	focalLength: number,
	aperture: number,
	shutterSpeed: string,
	iso: number
): Exif => ({
	takenAt: new Date(takenAt),
	camera: 'Fujifilm X100V',
	lens: '23mm f/2',
	focalLength,
	aperture,
	shutterSpeed,
	iso
});

const samples: readonly SamplePhoto[] = [
	{
		albumSlug: 'winter-walks',
		title: 'First snow',
		width: 1200,
		height: 800,
		exif: fullExif('2026-11-12T08:10:00Z', 23, 5.6, '1/500', 160)
	},
	{
		albumSlug: 'everyday',
		title: 'Desk light',
		width: 800,
		height: 1200,
		exif: fullExif('2026-11-02T19:40:00Z', 23, 2, '1/60', 1600)
	},
	{
		albumSlug: 'winter-walks',
		title: '',
		width: 1200,
		height: 1200,
		exif: { takenAt: new Date('2026-11-12T09:00:00Z'), aperture: 8, iso: 200 }
	},
	{
		albumSlug: 'everyday',
		title: 'Camera bag',
		width: 1200,
		height: 900,
		exif: fullExif('2026-10-28T14:20:00Z', 23, 2.8, '1/250', 400)
	},
	{
		albumSlug: 'winter-walks',
		title: 'Quiet shore',
		width: 900,
		height: 1200,
		exif: { camera: 'iPhone 15', focalLength: 26, aperture: 1.6, shutterSpeed: '1/1000', iso: 50 }
	},
	{ albumSlug: 'everyday', title: 'Window seat', width: 1200, height: 700, exif: {} },
	{
		albumSlug: 'winter-walks',
		title: 'Long way down',
		width: 800,
		height: 1100,
		exif: fullExif('2026-11-13T07:45:00Z', 23, 11, '1/125', 200)
	},
	{
		albumSlug: 'everyday',
		title: 'Corner store',
		width: 1200,
		height: 800,
		exif: fullExif('2026-10-30T17:05:00Z', 23, 4, '1/200', 800)
	},
	{
		albumSlug: 'winter-walks',
		title: 'Night sky',
		width: 1000,
		height: 1200,
		exif: fullExif('2026-11-13T21:30:00Z', 23, 2, '15', 3200)
	}
];

const toAlbumPhoto = (sample: SamplePhoto, i: number): AlbumPhoto =>
	buildAlbumPhoto({
		id: `sample-${i + 1}`,
		slug: `sample-${i + 1}`,
		title: sample.title,
		width: sample.width,
		height: sample.height,
		src: `https://picsum.photos/seed/maxyframes-${i + 1}/${sample.width}/${sample.height}`,
		thumbSrc: `https://picsum.photos/seed/maxyframes-${i + 1}/${sample.width}/${sample.height}`,
		exif: sample.exif
	});

/** Placeholder wall for local development until real uploads exist. */
export const samplePhotoCards: readonly PhotoCard[] = samples.map((sample, i) => {
	const { id, slug, title, width, height, src } = toAlbumPhoto(sample, i);
	return { id, slug, title, width, height, src, albumSlug: sample.albumSlug };
});

/** The placeholder photos that belong to one album, in order. */
export function sampleAlbumPhotos(albumSlug: string): readonly AlbumPhoto[] {
	return samples.flatMap((sample, i) =>
		sample.albumSlug === albumSlug ? [toAlbumPhoto(sample, i)] : []
	);
}
