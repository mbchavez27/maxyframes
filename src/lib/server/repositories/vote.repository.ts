import { and, eq, inArray, sql } from 'drizzle-orm';
import type { Vote, VoteTally } from '#lib/features/votes/index.ts';
import type { Database } from '../db/client';
import { photoVotes } from '../db/schema';

const isVote = (value: number): value is Vote => value === 1 || value === -1;

/** Thumbs up / down per photo, plus `visitorId`'s own vote. Photos with no votes are omitted. */
export async function tallyVotes(
	db: Database,
	photoIds: readonly string[],
	visitorId: string | undefined
): Promise<Map<string, VoteTally>> {
	const tallies = new Map<string, VoteTally>();
	if (photoIds.length === 0) return tallies;

	const counts = await db
		.select({
			photoId: photoVotes.photoId,
			up: sql<number>`sum(case when ${photoVotes.vote} = 1 then 1 else 0 end)`,
			down: sql<number>`sum(case when ${photoVotes.vote} = -1 then 1 else 0 end)`
		})
		.from(photoVotes)
		.where(inArray(photoVotes.photoId, [...photoIds]))
		.groupBy(photoVotes.photoId);
	for (const row of counts) tallies.set(row.photoId, { up: row.up, down: row.down });

	if (visitorId) {
		const mine = await db
			.select({ photoId: photoVotes.photoId, vote: photoVotes.vote })
			.from(photoVotes)
			.where(and(eq(photoVotes.visitorId, visitorId), inArray(photoVotes.photoId, [...photoIds])));
		for (const row of mine) {
			const tally = tallies.get(row.photoId);
			if (tally && isVote(row.vote)) tallies.set(row.photoId, { ...tally, mine: row.vote });
		}
	}

	return tallies;
}

/** Record, switch or (with `null`) remove one visitor's vote on one photo. */
export async function setVote(
	db: Database,
	input: { photoId: string; visitorId: string; vote: Vote | null }
): Promise<void> {
	const { photoId, visitorId, vote } = input;
	const key = and(eq(photoVotes.photoId, photoId), eq(photoVotes.visitorId, visitorId));

	if (vote === null) {
		await db.delete(photoVotes).where(key);
		return;
	}

	await db
		.insert(photoVotes)
		.values({ photoId, visitorId, vote })
		.onConflictDoUpdate({ target: [photoVotes.photoId, photoVotes.visitorId], set: { vote } });
}
