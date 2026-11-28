<script lang="ts">
	import type { AlbumPhoto } from '../schemas/photo.schema';
	import PhotoExifList from './PhotoExifList.svelte';

	let { photo, eager = false }: { photo: AlbumPhoto; eager?: boolean } = $props();
</script>

<!-- One album row: the photo on the left, its title and camera settings beside it. -->
<figure class="grid items-start gap-4 md:grid-cols-[2fr_1fr] md:gap-8">
	<img
		src={photo.src}
		alt={photo.title || 'Untitled photo'}
		width={photo.width}
		height={photo.height}
		loading={eager ? 'eager' : 'lazy'}
		decoding="async"
		class="block h-auto max-h-[85svh] w-auto max-w-full rounded-md"
	/>
	<figcaption class="space-y-2">
		{#if photo.title}
			<p class="font-display text-base font-semibold text-white">{photo.title}</p>
		{/if}
		<PhotoExifList exif={photo.exif} />
	</figcaption>
</figure>
