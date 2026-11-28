<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { AlbumPhoto } from '../schemas/photo.schema';
	import PhotoExifList from './PhotoExifList.svelte';

	let {
		photo,
		eager = false,
		actions
	}: { photo: AlbumPhoto; eager?: boolean; actions?: Snippet } = $props();
</script>

<!-- One album row: the photo on the left; its title, camera settings and actions (e.g. thumbs up)
     beside it. On phones the details drop under the photo. -->
<figure class="grid items-start gap-4 md:grid-cols-[2fr_1fr] md:gap-8">
	<img
		src={photo.src}
		alt={photo.title || 'Untitled photo'}
		width={photo.width}
		height={photo.height}
		loading={eager ? 'eager' : 'lazy'}
		decoding="async"
		class="block h-auto max-h-[85svh] w-auto max-w-full"
	/>
	<figcaption class="space-y-2">
		{#if photo.title}
			<p class="font-display text-base font-medium text-white">{photo.title}</p>
		{/if}
		<PhotoExifList exif={photo.exif} />
		{@render actions?.()}
	</figcaption>
</figure>
