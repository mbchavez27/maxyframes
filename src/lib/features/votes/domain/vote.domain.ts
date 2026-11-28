/** A visitor's opinion of one photo: thumbs up (1) or thumbs down (-1). */
export type Vote = 1 | -1;

/** Tally shown under a photo, plus this visitor's own vote if they cast one. */
export type VoteTally = {
	readonly up: number;
	readonly down: number;
	readonly mine?: Vote;
};

export const emptyTally: VoteTally = { up: 0, down: 0 };

/**
 * What a button press does: pressing the vote you already have undoes it (null),
 * otherwise the pressed vote becomes your vote (a new vote or a switch).
 */
export function nextVote(current: Vote | undefined, pressed: Vote): Vote | null {
	return current === pressed ? null : pressed;
}

/** The tally after this visitor's vote changes from `from` to `to`. Pure, for optimistic UI. */
export function applyVote(tally: VoteTally, to: Vote | null): VoteTally {
	const from = tally.mine;
	const up = tally.up - (from === 1 ? 1 : 0) + (to === 1 ? 1 : 0);
	const down = tally.down - (from === -1 ? 1 : 0) + (to === -1 ? 1 : 0);
	return to === null ? { up, down } : { up, down, mine: to };
}
