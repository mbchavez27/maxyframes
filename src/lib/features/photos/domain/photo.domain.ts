import type { Exif } from './exif.domain';

/** A photograph in the portfolio. Entity: identified by `id`. */
export interface Photo {
	readonly id: string;
	readonly slug: string;
	readonly title: string;
	readonly description: string;
	readonly width: number;
	readonly height: number;
	readonly exif: Exif;
	readonly publishedAt?: Date;
}

// TODO: isPublished(photo, now), aspectRatio(photo), slugify(title)
