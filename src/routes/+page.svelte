<script lang="ts">
	import { Hero } from '#lib/features/hero/index.ts';
	import SectionHeading from '#lib/components/shared/SectionHeading.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Hero />
<section class="page-container">
	<SectionHeading number="1." title="Selected Work" divider={false} />
	<!-- TODO: MasonryGrid of PhotoCard -->
	<p class="font-body text-sm font-light text-zinc-500">
		{data.selectedPhotos.length} photos
	</p>
</section>
