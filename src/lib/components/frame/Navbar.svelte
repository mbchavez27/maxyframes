<script lang="ts">
	import { resolve } from '$app/paths';
	import ProgressiveBlur from '#lib/components/shared/ProgressiveBlur.svelte';
</script>

<!-- Progressive-fade navbar: blur and darkness are strongest at the very top and melt into the page,
     with no hard edge. The zero-height sticky rail pins it without pushing the page down, and only the
     wordmark takes the pointer, so the fade never blocks the photos underneath. -->
<header class="pointer-events-none sticky top-0 z-50 h-0">
	<div class="relative h-24">
		<ProgressiveBlur edge="top" />
		<div
			class="absolute inset-0 bg-linear-to-b from-black/60 via-black/25 to-transparent"
			aria-hidden="true"
		></div>

		<div class="relative flex h-14 items-center justify-center">
			<a
				href={resolve('/')}
				class="pointer-events-auto flex flex-col items-center font-display text-lg leading-none font-extralight tracking-tighter text-white drop-shadow-[0_1px_4px_rgb(0_0_0/0.5)] md:text-xl"
			>
				<span class="intro animate-fade-in">maxyframes</span>
				<span class="intro mt-1.5 block h-px w-8 animate-draw-rule bg-white" aria-hidden="true"
				></span>
			</a>
		</div>
	</div>
</header>
