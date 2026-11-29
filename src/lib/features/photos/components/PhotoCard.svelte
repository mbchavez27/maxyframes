<script lang="ts">
	import { developWhenLoaded } from '#lib/motion/develop-when-loaded.ts';
	import { resolve } from '$app/paths';
	import type { PhotoCard } from '../schemas/photo.schema';

	let {
		photo,
		eager = false,
		delay = 0
	}: {
		photo: PhotoCard;
		eager?: boolean;
		/** Intro stagger: how long (ms) this photo waits before developing in. */
		delay?: number;
	} = $props();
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
		class="intro block h-auto w-full animate-develop"
		style:animation-delay="{delay}ms"
		data-develop="pending"
		{@attach developWhenLoaded}
	/>
	{#if photo.title}
		<span
			class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pt-10 pb-3 font-display text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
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
