import { error, fail } from '@sveltejs/kit';
import type { Cookies } from '@sveltejs/kit';
import { findSampleAlbum } from '#lib/features/albums/index.ts';
import { emptyTally, nextVote, voteFormSchema } from '#lib/features/votes/index.ts';
import { getDatabase } from '#lib/server/db/database.ts';
import { setVote, tallyVotes } from '#lib/server/repositories/vote.repository.ts';
import type { Actions, PageServerLoad } from './$types';

/** Anonymous visitor id: one vote per browser per photo. Only set once someone votes. */
const VISITOR_COOKIE = 'mf_visitor';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

// TODO: album.repository findAlbumBySlug(slug) → AlbumDetail
// Until the repository exists, serve placeholder albums in local dev only.
const findAlbum = (slug: string) => (import.meta.env.DEV ? findSampleAlbum(slug) : undefined);

function visitorIdFrom(cookies: Cookies): string {
	const existing = cookies.get(VISITOR_COOKIE);
	if (existing) return existing;
	const created = crypto.randomUUID();
	cookies.set(VISITOR_COOKIE, created, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: true,
		maxAge: ONE_YEAR_SECONDS
	});
	return created;
}

export const load: PageServerLoad = async ({ params, cookies }) => {
	const album = findAlbum(params.slug);
	if (!album) error(404, 'Album not found');

	const db = getDatabase();
	const tallies = db
		? await tallyVotes(
				db,
				album.photos.map((photo) => photo.id),
				cookies.get(VISITOR_COOKIE)
			)
		: new Map();

	return {
		album,
		votes: Object.fromEntries(
			album.photos.map((photo) => [photo.id, tallies.get(photo.id) ?? emptyTally])
		)
	};
};

export const actions: Actions = {
	vote: async ({ params, cookies, request }) => {
		const parsed = voteFormSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { message: 'Invalid vote' });

		const album = findAlbum(params.slug);
		const { photoId, vote: pressed } = parsed.data;
		if (!album?.photos.some((photo) => photo.id === photoId)) {
			return fail(404, { message: 'Photo not found' });
		}
		const db = getDatabase();
		if (!db) return fail(503, { message: 'Voting is unavailable' });

		const visitorId = visitorIdFrom(cookies);
		const current = (await tallyVotes(db, [photoId], visitorId)).get(photoId)?.mine;
		await setVote(db, { photoId, visitorId, vote: nextVote(current, pressed) });
	}
};
