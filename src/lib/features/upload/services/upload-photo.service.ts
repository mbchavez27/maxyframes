import type { AlbumPhoto } from '#lib/features/photos/index.ts';
import type { UploadMetaInput } from '../schemas/upload.schema';

/**
 * Browser-only: send one photo's files to the album upload endpoint, reporting progress 0–1.
 * Uses XMLHttpRequest because fetch() can't report upload progress.
 */
export function uploadPhoto(
	albumId: string,
	files: { original: File; display: File; thumb: File },
	meta: UploadMetaInput,
	onProgress: (fraction: number) => void
): Promise<AlbumPhoto> {
	const body = new FormData();
	body.set('meta', JSON.stringify(meta));
	body.set('original', files.original);
	body.set('display', files.display);
	body.set('thumb', files.thumb);

	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open('POST', `/api/admin/albums/${encodeURIComponent(albumId)}/photos`);
		xhr.responseType = 'json';
		xhr.upload.onprogress = (event) => {
			if (event.lengthComputable) onProgress(event.loaded / event.total);
		};
		xhr.onload = () => {
			if (xhr.status === 201) resolve(xhr.response as AlbumPhoto);
			else {
				const message = (xhr.response as { message?: string } | null)?.message;
				reject(new Error(message ?? `Upload failed (${xhr.status})`));
			}
		};
		xhr.onerror = () => reject(new Error('Network error, check your connection'));
		xhr.send(body);
	});
}
