<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import Aperture from '@lucide/svelte/icons/aperture';
	import { applyVote, nextVote, type Vote, type VoteTally } from '../domain/vote.domain';

	let {
		photoId,
		tally,
		onliked
	}: {
		photoId: string;
		tally: VoteTally;
		/** Called the moment a tap turns into a like (not on unlike), e.g. to flash the photo. */
		onliked?: () => void;
	} = $props();

	// Optimistic tally while a vote is in flight; cleared once the server's numbers arrive.
	let pending = $state<VoteTally | null>(null);
	const shown = $derived(pending ?? tally);
	const liked = $derived(shown.mine === 1);

	const submit: SubmitFunction = ({ submitter }) => {
		const pressed = Number(submitter?.getAttribute('value')) as Vote;
		const next = nextVote(shown.mine, pressed);
		pending = applyVote(shown, next);
		if (next === 1) onliked?.();
		return async ({ result, update }) => {
			if (result.type === 'success') await update({ reset: false });
			pending = null;
		};
	};
</script>

<!-- The photo's like: a camera aperture that turns like a shutter firing when liked; tap again to take
     it back. Works without JS (plain POST); with JS it updates instantly. -->
<form method="POST" action="?/vote" use:enhance={submit} class="flex items-center pt-1">
	<input type="hidden" name="photoId" value={photoId} />
	<button
		type="submit"
		name="vote"
		value="1"
		aria-pressed={liked}
		aria-label="Like, {shown.up}"
		title={liked ? 'Unlike' : 'Like'}
		class={[
			'flex items-center gap-1.5 font-mono text-xs tabular-nums transition-colors duration-200 hover:text-white',
			liked ? 'text-white' : 'text-zinc-400'
		]}
	>
		<span
			class={['block transition-transform duration-500 ease-out', liked && 'rotate-60']}
			aria-hidden="true"
		>
			<Aperture
				size={18}
				strokeWidth={1.5}
				fill={liked ? 'currentColor' : 'none'}
				fill-opacity={0.2}
			/>
		</span>
		{shown.up}
	</button>
</form>
