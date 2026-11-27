<script lang="ts">
	// TODO: scroll-driven curtains (STYLE.md §3) — panels slide from translateX(∓100%) to 0
	// on a spring (svelte/motion), starting closed on content pages. Static for now.
	interface Props {
		curtainsClosed?: boolean;
	}
	let { curtainsClosed = true }: Props = $props();
</script>

<div class="pointer-events-none fixed inset-0 -z-10 bg-zinc-950" aria-hidden="true">
	{#if curtainsClosed}
		<div class="absolute inset-y-0 left-0 w-1/2 bg-curtain">
			<div class="absolute inset-0 bg-black/40"></div>
		</div>
		<div class="absolute inset-y-0 right-0 w-1/2 bg-curtain">
			<div class="absolute inset-0 bg-black/40"></div>
		</div>
	{/if}
</div>
