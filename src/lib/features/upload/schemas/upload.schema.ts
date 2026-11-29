import { z } from 'zod';

const optionalText = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.optional()
		.transform((value) => (value ? value : undefined));

/**
 * Camera settings sent with an upload. Read from the file in the browser, so untrusted: every field
 * is optional and range-checked, and anything odd is rejected rather than stored.
 */
export const uploadExifSchema = z.object({
	takenAt: z.coerce.date().optional(),
	camera: optionalText(120),
	lens: optionalText(120),
	focalLength: z.number().positive().max(5000).optional(),
	aperture: z.number().positive().max(128).optional(),
	shutterSpeed: optionalText(20),
	iso: z.number().int().positive().max(1_000_000).optional()
});

/** The JSON `meta` part of a photo upload. */
export const uploadMetaSchema = z.object({
	title: z.string().trim().max(120).default(''),
	width: z.number().int().positive().max(100_000),
	height: z.number().int().positive().max(100_000),
	originalType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
	exif: uploadExifSchema.prefault({})
});

export type UploadMeta = z.infer<typeof uploadMetaSchema>;
export type UploadMetaInput = z.input<typeof uploadMetaSchema>;
