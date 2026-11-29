<script lang="ts">
	import PageHero from '#lib/components/shared/PageHero.svelte';
	import { PhotoRow } from '#lib/features/photos/index.ts';
	import { VoteButtons } from '#lib/features/votes/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.album.title} · maxyframes</title>
</svelte:head>

<PageHero title={data.album.title} description={data.album.description} centered />

<ol class="mt-10 space-y-16 page-container md:mt-14 md:space-y-24">
	{#each data.album.photos as photo, i (photo.id)}
		<li>
			<PhotoRow {photo} eager={i === 0} delay={Math.min(i, 3) * 120}>
				{#snippet actions(flash)}
					<VoteButtons photoId={photo.id} tally={data.votes[photo.id]} onliked={flash} />
				{/snippet}
			</PhotoRow>
		</li>
	{/each}
</ol>
