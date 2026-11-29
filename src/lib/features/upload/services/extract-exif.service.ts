import { EXIF_TAGS, toUploadExif, type RawExif } from '../domain/exif-mapping';

/**
 * Browser-only: read the camera settings from a photo before upload. exifr is imported on demand so
 * it stays off every other page. A file without EXIF (or that exifr can't read) just has none.
 * The server re-validates the result: EXIF is untrusted input. Never import this from server code.
 */
export async function extractExif(file: File) {
	try {
		const { parse } = await import('exifr');
		const raw = (await parse(file, { pick: [...EXIF_TAGS] })) as RawExif | undefined;
		return toUploadExif(raw);
	} catch {
		return {};
	}
}
