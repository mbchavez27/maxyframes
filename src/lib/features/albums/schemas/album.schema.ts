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
	readonly id: string;
	readonly slug: string;
	readonly title: string;
	readonly description: string;
	readonly photos: readonly AlbumPhoto[];
};

/** The CMS create/edit album form. Re-validated on the server in the form action. */
export const albumFormSchema = z.object({
	title: z.string().trim().min(1, 'Give the album a title').max(80),
	description: z.string().trim().max(300).default('')
});

export type AlbumForm = z.infer<typeof albumFormSchema>;
