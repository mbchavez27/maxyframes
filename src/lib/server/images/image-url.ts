/** The web-ready sizes made in the browser at upload time and served from R2. */
export type ImageKind = 'display' | 'thumb';

/** Only these sizes are public; `originals/` can never be requested through /images. */
export function isImageKind(value: string): value is ImageKind {
	return value === 'display' || value === 'thumb';
}

/** Public URL of a photo at one size, served by `src/routes/images/[kind]/[file]/+server.ts`. */
export function photoSrc(photoId: string, kind: ImageKind): string {
	return `/images/${kind}/${photoId}.webp`;
}
