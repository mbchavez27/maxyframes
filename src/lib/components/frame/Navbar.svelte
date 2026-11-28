<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<!-- Progressive-fade navbar: blur and darkness are strongest at the very top and melt into the page,
     with no hard edge. The zero-height sticky rail pins it without pushing the page down, and only the
     wordmark takes the pointer, so the fade never blocks the photos underneath. -->
<header class="pointer-events-none sticky top-0 z-50 h-0">
	<div class="relative h-24">
		<div class="absolute inset-0" aria-hidden="true">
			<div class="blur-layer blur-1"></div>
			<div class="blur-layer blur-2"></div>
			<div class="blur-layer blur-3"></div>
			<div class="blur-layer blur-4"></div>
			<div class="absolute inset-0 bg-linear-to-b from-black/60 via-black/25 to-transparent"></div>
		</div>

		<div class="relative flex h-14 items-center justify-center">
			<a
				href={resolve('/')}
				class="pointer-events-auto flex flex-col items-center font-display text-lg leading-none font-extralight tracking-tighter text-white drop-shadow-[0_1px_4px_rgb(0_0_0/0.5)] md:text-xl"
			>
				<span>maxyframes</span>
				<span class="mt-1.5 block h-px w-8 animate-draw-rule bg-white" aria-hidden="true"></span>
			</a>
		</div>
	</div>
</header>

<style>
	/* Stacked blurs: each is stronger but masked to a shorter band at the top,
	   so the blur ramps down smoothly instead of ending in a hard edge. */
	.blur-layer {
		position: absolute;
		inset: 0;
	}

	.blur-1 {
		backdrop-filter: blur(1px);
		mask-image: linear-gradient(to bottom, black 0%, black 60%, transparent 100%);
	}

	.blur-2 {
		backdrop-filter: blur(3px);
		mask-image: linear-gradient(to bottom, black 0%, black 50%, transparent 85%);
	}

	.blur-3 {
		backdrop-filter: blur(6px);
		mask-image: linear-gradient(to bottom, black 0%, black 30%, transparent 65%);
	}

	.blur-4 {
		backdrop-filter: blur(12px);
		mask-image: linear-gradient(to bottom, black 0%, black 15%, transparent 45%);
	}
</style>
