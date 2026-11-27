import { z } from 'zod';

export const albumCardSchema = z.object({
	id: z.string(),
	slug: z.string(),
	title: z.string(),
	photoCount: z.number().int().nonnegative(),
	coverSrc: z.string().optional()
});

export type AlbumCard = z.infer<typeof albumCardSchema>;

// TODO: albumFormSchema for the admin create/edit form.
