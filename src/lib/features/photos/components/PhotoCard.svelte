<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PhotoCard } from '../schemas/photo.schema';

	let { photo, eager = false }: { photo: PhotoCard; eager?: boolean } = $props();
</script>

<!-- A photo on the wall. Opens its album when it has one; the title fades in on hover or focus. -->
{#snippet tile()}
	<img
		src={photo.src}
		alt={photo.title || 'Untitled photo'}
		width={photo.width}
		height={photo.height}
		loading={eager ? 'eager' : 'lazy'}
		decoding="async"
		class="block h-auto w-full"
	/>
	{#if photo.title}
		<span
			class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pt-10 pb-3 font-display text-sm font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
			aria-hidden="true"
		>
			{photo.title}
		</span>
	{/if}
{/snippet}

{#if photo.albumSlug}
	<a href={resolve('/albums/[slug]', { slug: photo.albumSlug })} class="group relative block">
		{@render tile()}
	</a>
{:else}
	<figure class="group relative">
		{@render tile()}
	</figure>
{/if}
