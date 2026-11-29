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

/** URL-safe slug from a title: lowercase ASCII words joined by dashes ("Winter Walks!" → "winter-walks"). */
export function slugify(title: string): string {
	return title
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60)
		.replace(/-+$/g, '');
}

/** Size that fits inside a `max`×`max` box, keeping the aspect ratio and never upscaling. */
export function fitWithin(
	width: number,
	height: number,
	max: number
): { width: number; height: number } {
	const scale = Math.min(1, max / Math.max(width, height));
	return {
		width: Math.max(1, Math.round(width * scale)),
		height: Math.max(1, Math.round(height * scale))
	};
}
