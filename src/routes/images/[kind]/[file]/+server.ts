import { error } from '@sveltejs/kit';
import { isImageKind } from '#lib/server/images/image-url.ts';
import { photoBucket, sizedKey } from '#lib/server/storage/originals.storage.ts';
import type { RequestHandler } from './$types';

/** Streams a photo's web-ready size from R2. Originals are never reachable here. */
export const GET: RequestHandler = async ({ params, request }) => {
	const photoId = params.file.endsWith('.webp') ? params.file.slice(0, -'.webp'.length) : '';
	if (!isImageKind(params.kind) || !/^[\w-]+$/.test(photoId)) error(404, 'Not found');

	const bucket = photoBucket();
	if (!bucket) error(404, 'Not found');

	const object = await bucket.get(sizedKey(photoId, params.kind), {
		onlyIf: request.headers
	});
	if (!object) error(404, 'Not found');

	const headers = new Headers();
	object.writeHttpMetadata(headers);
	headers.set('etag', object.httpEtag);
	headers.set('cache-control', 'public, max-age=31536000, immutable');

	// `onlyIf` matched the browser's cached copy: R2 returns the object without a body.
	if (!('body' in object)) return new Response(null, { status: 304, headers });
	return new Response(object.body, { headers });
};
