<script lang="ts">
	interface Props {
		title: string;
		description?: string;
	}
	let { title, description }: Props = $props();
</script>

<div class="mb-3 animate-reveal-on-load page-container pt-20 md:pt-24">
	<h1 class="font-display text-2xl leading-snug font-medium text-white md:text-3xl">
		{title}
	</h1>
	{#if description}
		<p class="mt-1 font-body text-sm font-light text-zinc-400">{description}</p>
	{/if}
</div>
