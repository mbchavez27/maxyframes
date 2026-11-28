<script lang="ts">
	import MasonryGrid from '#lib/components/shared/MasonryGrid.svelte';
	import { PhotoTile } from '#lib/features/photos/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<section>
	<!-- Zero-height sticky rail: the title rides over the wall under the navbar without taking up space. -->
	<div class="pointer-events-none sticky top-14 z-10 h-0">
		<h1
			class="relative top-3 left-3 inline-block rounded-md bg-black/30 px-3 py-2 font-display text-2xl leading-none font-bold tracking-tight text-white drop-shadow-[0_1px_4px_rgb(0_0_0/0.5)] backdrop-blur-md md:top-4 md:left-4 md:px-4 md:py-3 md:text-4xl"
		>
			Photo Album
		</h1>
	</div>

	{#if data.photos.length > 0}
		<MasonryGrid>
			{#each data.photos as photo, i (photo.id)}
				<PhotoTile {photo} eager={i < 3} />
			{/each}
		</MasonryGrid>
	{:else}
		<p class="py-32 text-center font-body text-sm font-light text-zinc-400">No photos yet.</p>
	{/if}
</section>
