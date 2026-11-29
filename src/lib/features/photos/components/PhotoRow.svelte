<script lang="ts">
	import { developWhenLoaded } from '#lib/motion/develop-when-loaded.ts';
	import type { Snippet } from 'svelte';
	import type { AlbumPhoto } from '../schemas/photo.schema';
	import PhotoExifList from './PhotoExifList.svelte';

	let {
		photo,
		eager = false,
		delay = 0,
		actions
	}: {
		photo: AlbumPhoto;
		eager?: boolean;
		/** Intro stagger: how long (ms) this photo waits before developing in. */
		delay?: number;
		actions?: Snippet<[flash: () => void]>;
	} = $props();

	// Bumped on every like; re-keying the overlay restarts the shutter-flash animation.
	let flashes = $state(0);
	const flash = () => flashes++;
</script>

<!-- One album row: the photo on the left; its title, camera settings and actions (e.g. the like)
     beside it. On phones the details drop under the photo. -->
<figure class="grid items-start gap-4 md:grid-cols-[2fr_1fr] md:gap-8">
	<div class="relative w-fit max-w-full">
		<img
			src={photo.src}
			alt={photo.title || 'Untitled photo'}
			width={photo.width}
			height={photo.height}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			class="intro block h-auto max-h-[85svh] w-auto max-w-full animate-develop"
			style:animation-delay="{delay}ms"
			data-develop="pending"
			{@attach developWhenLoaded}
		/>
		{#key flashes}
			{#if flashes > 0}
				<div
					class="pointer-events-none absolute inset-0 animate-shutter-flash bg-white"
					aria-hidden="true"
				></div>
			{/if}
		{/key}
	</div>
	<figcaption class="space-y-2">
		{#if photo.title}
			<p class="font-display text-base font-medium text-white">{photo.title}</p>
		{/if}
		<PhotoExifList exif={photo.exif} />
		{@render actions?.(flash)}
	</figcaption>
</figure>
