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

/** How photographers call the big makers, keyed by the first word cameras write in `Make`. */
const KNOWN_MAKERS: Record<string, string> = {
	nikon: 'Nikon',
	fujifilm: 'Fujifilm',
	olympus: 'Olympus',
	om: 'OM System',
	sony: 'Sony',
	canon: 'Canon',
	panasonic: 'Panasonic',
	ricoh: 'Ricoh',
	pentax: 'Pentax',
	leica: 'Leica',
	samsung: 'Samsung',
	google: 'Google',
	apple: 'Apple',
	dji: 'DJI',
	hasselblad: 'Hasselblad',
	sigma: 'Sigma'
};

/** Makers whose model names stand alone ("iPhone 15", not "Apple iPhone 15"). */
const SELF_NAMED_MAKERS = new Set(['apple']);

const firstWord = (value: string) => value.trim().split(/[\s,]+/)[0] ?? '';

/**
 * A maker as photographers say it: "NIKON CORPORATION" → "Nikon", "OLYMPUS OPTICAL CO.,LTD" →
 * "Olympus", "OM Digital Solutions" → "OM System"; unknown makers keep their first word, tidied.
 */
export function makerName(make: string): string {
	const word = firstWord(make);
	const known = KNOWN_MAKERS[word.toLowerCase()];
	if (known) return known;
	const isAllCaps = word.length > 3 && word === word.toUpperCase();
	return isAllCaps ? word[0] + word.slice(1).toLowerCase() : word;
}

/**
 * "FUJIFILM" + "X100V" → "Fujifilm X100V"; "NIKON CORPORATION" + "NIKON Z 6" → "Nikon Z 6";
 * "Apple" + "iPhone 15" → "iPhone 15".
 */
function cameraName(make?: string, model?: string): string | undefined {
	if (!make) return model;
	const maker = makerName(make);
	if (!model) return maker;
	const makeWord = firstWord(make).toLowerCase();
	if (SELF_NAMED_MAKERS.has(makeWord)) return model;
	// The model repeats the maker ("NIKON Z 6", "Canon EOS R6"): swap in the tidy maker name.
	const modelWord = firstWord(model);
	if (modelWord.toLowerCase() === makeWord || modelWord.toLowerCase() === maker.toLowerCase()) {
		return `${maker}${model.trim().slice(modelWord.length)}`;
	}
	return `${maker} ${model.trim()}`;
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
