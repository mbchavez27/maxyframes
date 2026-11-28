<script lang="ts">
	import PageHero from '#lib/components/shared/PageHero.svelte';
	import { PhotoRow } from '#lib/features/photos/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.album.title} · maxyframes</title>
</svelte:head>

<PageHero title={data.album.title} description={data.album.description} />

<ol class="divide-y divide-primary/10 page-container">
	{#each data.album.photos as photo, i (photo.id)}
		<li class="py-8 md:py-10">
			<PhotoRow {photo} eager={i === 0} />
		</li>
	{/each}
</ol>
