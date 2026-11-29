import type { UploadMetaInput } from '../schemas/upload.schema';

type UploadExif = NonNullable<UploadMetaInput['exif']>;

/** The raw EXIF tags we read from a file (as exifr returns them). Everything may be missing. */
export type RawExif = {
	DateTimeOriginal?: unknown;
	Make?: unknown;
	Model?: unknown;
	LensModel?: unknown;
	FocalLength?: unknown;
	FNumber?: unknown;
	ExposureTime?: unknown;
	ISO?: unknown;
};

export const EXIF_TAGS: readonly (keyof RawExif)[] = [
	'DateTimeOriginal',
	'Make',
	'Model',
	'LensModel',
	'FocalLength',
	'FNumber',
	'ExposureTime',
	'ISO'
];

const text = (value: unknown) =>
	typeof value === 'string' && value.trim() ? value.trim() : undefined;
const positive = (value: unknown) =>
	typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined;

/** Exposure time in seconds → how cameras print it: 0.004 → "1/250", 0.5 → "1/2", 2 → "2". */
export function formatShutter(seconds: number): string {
	if (seconds >= 1) return String(Math.round(seconds * 10) / 10);
	return `1/${Math.round(1 / seconds)}`;
}

/** Makers whose model names stand alone ("iPhone 15", not "Apple iPhone 15"). */
const SELF_NAMED_MAKERS = new Set(['apple']);

/** "FUJIFILM" + "X100V" → "Fujifilm X100V"; a model that already names the maker is kept as is. */
function cameraName(make?: string, model?: string): string | undefined {
	if (!model) return make;
	const makerWord = make?.toLowerCase().split(' ')[0] ?? '';
	if (!make || SELF_NAMED_MAKERS.has(makerWord) || model.toLowerCase().startsWith(makerWord)) {
		return model;
	}
	const maker = make.length > 3 ? make[0] + make.slice(1).toLowerCase() : make;
	return `${maker} ${model}`;
}

/** Map raw EXIF to the upload's camera settings, dropping anything missing or nonsensical. */
export function toUploadExif(raw: RawExif | undefined): UploadExif {
	if (!raw) return {};
	const takenAt = raw.DateTimeOriginal instanceof Date ? raw.DateTimeOriginal : undefined;
	const exposure = positive(raw.ExposureTime);
	const focal = positive(raw.FocalLength);
	const aperture = positive(raw.FNumber);
	const iso = positive(raw.ISO);
	return {
		...(takenAt && !Number.isNaN(takenAt.getTime()) && { takenAt }),
		...(cameraName(text(raw.Make), text(raw.Model)) && {
			camera: cameraName(text(raw.Make), text(raw.Model))
		}),
		...(text(raw.LensModel) && { lens: text(raw.LensModel) }),
		...(focal && { focalLength: Math.round(focal * 10) / 10 }),
		...(aperture && { aperture: Math.round(aperture * 10) / 10 }),
		...(exposure && { shutterSpeed: formatShutter(exposure) }),
		...(iso && { iso: Math.round(iso) })
	};
}
