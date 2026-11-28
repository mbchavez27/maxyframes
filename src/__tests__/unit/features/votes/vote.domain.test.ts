import { describe, expect, it } from 'vitest';
import { applyVote, nextVote } from '#lib/features/votes/domain/vote.domain.ts';

describe('nextVote', () => {
	it('casts the pressed vote when the visitor has none', () => {
		expect(nextVote(undefined, 1)).toBe(1);
		expect(nextVote(undefined, -1)).toBe(-1);
	});

	it('undoes the vote when the same button is pressed again', () => {
		expect(nextVote(1, 1)).toBeNull();
		expect(nextVote(-1, -1)).toBeNull();
	});

	it('switches to the other vote', () => {
		expect(nextVote(1, -1)).toBe(-1);
		expect(nextVote(-1, 1)).toBe(1);
	});
});

describe('applyVote', () => {
	it('adds a new vote to the tally', () => {
		expect(applyVote({ up: 2, down: 1 }, 1)).toEqual({ up: 3, down: 1, mine: 1 });
	});

	it('moves a switched vote from one side to the other', () => {
		expect(applyVote({ up: 3, down: 1, mine: 1 }, -1)).toEqual({ up: 2, down: 2, mine: -1 });
	});

	it('removes an undone vote', () => {
		expect(applyVote({ up: 3, down: 1, mine: 1 }, null)).toEqual({ up: 2, down: 1 });
	});
});
