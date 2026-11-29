<script lang="ts">
	import MasonryGrid from '#lib/components/shared/MasonryGrid.svelte';
	import { PhotoTile } from '#lib/features/photos/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<section>
	<h1 class="sr-only">maxyframes</h1>

	{#if data.photos.length > 0}
		<MasonryGrid>
			{#each data.photos as photo, i (photo.id)}
				<PhotoTile {photo} eager={i < 3} delay={Math.min(i, 8) * 90} />
			{/each}
		</MasonryGrid>
	{:else}
		<p class="py-32 text-center font-body text-sm font-light text-zinc-400">No photos yet.</p>
	{/if}
</section>
