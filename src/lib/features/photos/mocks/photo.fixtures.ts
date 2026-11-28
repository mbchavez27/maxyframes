import type { PhotoCard } from '../schemas/photo.schema';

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

const sampleSizes = [
	[1200, 800],
	[800, 1200],
	[1200, 1200],
	[1200, 900],
	[900, 1200],
	[1200, 700],
	[800, 1100],
	[1200, 800],
	[1000, 1200]
] as const;

/** Placeholder wall for local development until real uploads exist. */
export const samplePhotoCards: readonly PhotoCard[] = sampleSizes.map(([width, height], i) =>
	buildPhotoCard({
		id: `sample-${i + 1}`,
		slug: `sample-${i + 1}`,
		title: `Sample ${i + 1}`,
		width,
		height,
		src: `https://picsum.photos/seed/maxyframes-${i + 1}/${width}/${height}`
	})
);
