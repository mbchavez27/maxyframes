<script lang="ts">
	import SectionHeading from '#lib/components/shared/SectionHeading.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<h1 class="sr-only">maxyframes</h1>
<section class="page-container">
	<SectionHeading number="1." title="Selected Work" divider={false} />
	<!-- TODO: MasonryGrid of PhotoCard -->
	<p class="font-body text-sm font-light text-zinc-400">
		{data.selectedPhotos.length} photos
	</p>
</section>
