<script lang="ts">
	interface Props {
		title: string;
		description?: string;
		/** Centre the title and description, matching the centred navbar and footer. */
		centered?: boolean;
	}
	let { title, description, centered = false }: Props = $props();
</script>

<div class={['mb-3 animate-reveal-on-load page-container pt-28', centered && 'text-center']}>
	<h1 class="font-display text-2xl leading-snug font-medium text-white md:text-3xl">
		{title}
	</h1>
	{#if description}
		<p class={['mt-1 font-body text-sm font-light text-zinc-400', centered && 'mx-auto max-w-xl']}>
			{description}
		</p>
	{/if}
</div>
