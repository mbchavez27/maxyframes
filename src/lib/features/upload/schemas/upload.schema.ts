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

/** Form fields arrive as strings; blank means "not recorded". */
const blank = (value: unknown) =>
	typeof value === 'string' && value.trim() === '' ? undefined : value;
const formNumber = <T extends z.ZodType>(schema: T) =>
	z.preprocess((value) => {
		const present = blank(value);
		return typeof present === 'string' ? Number(present) : present;
	}, schema.optional());

/**
 * The CMS "Details" form for one photo: title plus camera settings, typed in by hand. Same rules as
 * the upload (`uploadExifSchema`); a blank field clears that value. `takenAt` comes from a
 * `datetime-local` input and is read as UTC, matching how dates are shown (formatTakenAt).
 */
export const photoDetailsFormSchema = z.object({
	photoId: z.string().min(1),
	title: z.string().trim().max(120).default(''),
	camera: z.preprocess(blank, uploadExifSchema.shape.camera),
	lens: z.preprocess(blank, uploadExifSchema.shape.lens),
	shutterSpeed: z.preprocess(blank, uploadExifSchema.shape.shutterSpeed),
	focalLength: formNumber(z.number().positive().max(5000)),
	aperture: formNumber(z.number().positive().max(128)),
	iso: formNumber(z.number().int().positive().max(1_000_000)),
	takenAt: z.preprocess(
		(value) => {
			const present = blank(value);
			return typeof present === 'string' ? new Date(`${present}Z`) : present;
		},
		z
			.date()
			.refine((date) => !Number.isNaN(date.getTime()), 'Invalid date')
			.optional()
	)
});

export type PhotoDetailsForm = z.infer<typeof photoDetailsFormSchema>;
