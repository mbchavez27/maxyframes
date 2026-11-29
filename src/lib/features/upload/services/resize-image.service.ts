import { fitWithin } from '#lib/features/photos/index.ts';

export const DISPLAY_MAX = 2400;
export const THUMB_MAX = 800;

export class UnsupportedImageError extends Error {
	constructor() {
		super('Format not supported, export as JPEG');
	}
}

async function encode(bitmap: ImageBitmap, max: number, quality: number): Promise<File> {
	const { width, height } = fitWithin(bitmap.width, bitmap.height, max);
	const canvas = new OffscreenCanvas(width, height);
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Canvas is not available');
	context.imageSmoothingQuality = 'high';
	context.drawImage(bitmap, 0, 0, width, height);
	const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
	if (blob.type !== 'image/webp') throw new Error('This browser cannot make WebP images');
	return new File([blob], `${max}.webp`, { type: 'image/webp' });
}

/**
 * Browser-only: make the two web sizes of a photo (2400px display, 800px thumb) as WebP, with the
 * camera's rotation applied, and report the original's upright size.
 */
export async function resizeImage(file: File) {
	let bitmap: ImageBitmap;
	try {
		bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
	} catch {
		throw new UnsupportedImageError();
	}
	try {
		const [display, thumb] = await Promise.all([
			encode(bitmap, DISPLAY_MAX, 0.85),
			encode(bitmap, THUMB_MAX, 0.8)
		]);
		return { width: bitmap.width, height: bitmap.height, display, thumb };
	} finally {
		bitmap.close();
	}
}
