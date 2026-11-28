<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import ThumbsUp from '@lucide/svelte/icons/thumbs-up';
	import { applyVote, nextVote, type Vote, type VoteTally } from '../domain/vote.domain';

	let { photoId, tally }: { photoId: string; tally: VoteTally } = $props();

	// Optimistic tally while a vote is in flight; cleared once the server's numbers arrive.
	let pending = $state<VoteTally | null>(null);
	const shown = $derived(pending ?? tally);

	const submit: SubmitFunction = ({ submitter }) => {
		const pressed = Number(submitter?.getAttribute('value')) as Vote;
		pending = applyVote(shown, nextVote(shown.mine, pressed));
		return async ({ result, update }) => {
			if (result.type === 'success') await update({ reset: false });
			pending = null;
		};
	};

	const buttonClass =
		'flex items-center gap-1.5 font-mono text-xs tabular-nums transition-colors duration-200 hover:text-white';
</script>

<!-- Thumbs up for one photo; tap again to take it back. Works without JS (plain POST); with JS it updates instantly. -->
<form method="POST" action="?/vote" use:enhance={submit} class="flex items-center pt-1">
	<input type="hidden" name="photoId" value={photoId} />
	<button
		type="submit"
		name="vote"
		value="1"
		aria-pressed={shown.mine === 1}
		aria-label="Thumbs up, {shown.up}"
		class={[buttonClass, shown.mine === 1 ? 'text-white' : 'text-zinc-400']}
	>
		<ThumbsUp
			size={18}
			strokeWidth={1.5}
			fill={shown.mine === 1 ? 'currentColor' : 'none'}
			aria-hidden="true"
		/>
		{shown.up}
	</button>
</form>
