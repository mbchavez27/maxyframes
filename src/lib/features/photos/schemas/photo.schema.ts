import { z } from 'zod';
import type { Exif } from '../domain/exif.domain';

/** What a gallery card needs. Read model, shaped for the view. */
export const photoCardSchema = z.object({
	id: z.string(),
	slug: z.string(),
	title: z.string(),
	width: z.number().int().positive(),
	height: z.number().int().positive(),
	src: z.string(),
	/** The album this photo opens on the home wall. */
	albumSlug: z.string().optional()
});

export type PhotoCard = z.infer<typeof photoCardSchema>;

/** One row on an album page: the photo plus its camera settings. An empty title means untitled. */
export type AlbumPhoto = Omit<PhotoCard, 'albumSlug'> & {
	readonly exif: Exif;
	/** Small version for lists (the CMS); `src` is the full display size. */
	readonly thumbSrc: string;
};

/** Admin upload/edit form. Re-validated on the server in the form action. */
export const photoFormSchema = z.object({
	title: z.string().trim().min(1).max(120),
	slug: z
		.string()
		.trim()
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes'),
	description: z.string().trim().max(2000).default(''),
	takenAt: z.coerce.date().optional(),
	camera: z.string().trim().max(120).optional(),
	lens: z.string().trim().max(120).optional(),
	focalLength: z.number().positive().optional(),
	aperture: z.number().positive().optional(),
	shutterSpeed: z.string().trim().max(20).optional(),
	iso: z.number().int().positive().optional()
});

export type PhotoForm = z.infer<typeof photoFormSchema>;
