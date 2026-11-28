export type { Vote, VoteTally } from './domain/vote.domain';
export { emptyTally, nextVote } from './domain/vote.domain';
export { voteFormSchema } from './schemas/vote.schema';
export { default as VoteButtons } from './components/VoteButtons.svelte';
