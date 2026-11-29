import { env } from 'cloudflare:workers';
import type { ImageKind } from '../images/image-url';

/**
 * Photo files in R2 (binding: PHOTOS), keyed by photo id so a key never changes:
 *   originals/<id>.<ext>  the untouched upload, never served publicly
 *   display/<id>.webp     2400px, album rows
 *   thumb/<id>.webp       800px, the wall and the CMS
 */
export function photoBucket(): R2Bucket | undefined {
	return env.PHOTOS;
}

const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;
export type OriginalType = keyof typeof EXTENSIONS;

export const originalKey = (photoId: string, type: OriginalType) =>
	`originals/${photoId}.${EXTENSIONS[type]}`;

export const sizedKey = (photoId: string, kind: ImageKind) => `${kind}/${photoId}.webp`;

const IMMUTABLE = 'public, max-age=31536000, immutable';

/** Store all three files for a new photo. Returns the original's key. */
export async function putPhotoObjects(
	bucket: R2Bucket,
	photoId: string,
	files: { original: File; originalType: OriginalType; display: File; thumb: File }
): Promise<string> {
	const key = originalKey(photoId, files.originalType);
	await Promise.all([
		bucket.put(key, await files.original.arrayBuffer(), {
			httpMetadata: { contentType: files.originalType }
		}),
		bucket.put(sizedKey(photoId, 'display'), await files.display.arrayBuffer(), {
			httpMetadata: { contentType: 'image/webp', cacheControl: IMMUTABLE }
		}),
		bucket.put(sizedKey(photoId, 'thumb'), await files.thumb.arrayBuffer(), {
			httpMetadata: { contentType: 'image/webp', cacheControl: IMMUTABLE }
		})
	]);
	return key;
}

/** Remove every file of a photo. Safe to call for keys that don't exist. */
export async function deletePhotoObjects(
	bucket: R2Bucket,
	photoId: string,
	originalR2Key: string
): Promise<void> {
	await bucket.delete([originalR2Key, sizedKey(photoId, 'display'), sizedKey(photoId, 'thumb')]);
}
