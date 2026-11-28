<script lang="ts">
	import type { PhotoCard } from '../schemas/photo.schema';

	let { photo, eager = false }: { photo: PhotoCard; eager?: boolean } = $props();
</script>

<!-- A photo on the wall. No detail page: the title only fades in on hover. -->
<figure class="group relative">
	<img
		src={photo.src}
		alt={photo.title}
		width={photo.width}
		height={photo.height}
		loading={eager ? 'eager' : 'lazy'}
		decoding="async"
		class="block h-auto w-full"
	/>
	<span
		class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pt-10 pb-3 font-display text-sm font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100"
		aria-hidden="true"
	>
		{photo.title}
	</span>
</figure>
