import { z } from 'zod';
import type { AlbumPhoto } from '#lib/features/photos/index.ts';

export const albumCardSchema = z.object({
	id: z.string(),
	slug: z.string(),
	title: z.string(),
	photoCount: z.number().int().nonnegative(),
	coverSrc: z.string().optional()
});

export type AlbumCard = z.infer<typeof albumCardSchema>;

/** Read model for an album page: one header, then its photos in order. */
export type AlbumDetail = {
	readonly slug: string;
	readonly title: string;
	readonly description: string;
	readonly photos: readonly AlbumPhoto[];
};

// TODO: albumFormSchema for the admin create/edit form.
