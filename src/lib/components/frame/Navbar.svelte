<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<!-- No bar: the wordmark floats top-left on every page, on a blurred panel so it reads over photos.
     The zero-height sticky rail keeps it pinned without pushing the page down. -->
<header class="pointer-events-none sticky top-0 z-50 h-0">
	<a
		href={resolve('/')}
		class="pointer-events-auto relative top-3 left-3 inline-flex flex-col rounded-md bg-black/30 px-3 py-2 font-display text-lg leading-none font-extralight tracking-tighter text-white drop-shadow-[0_1px_4px_rgb(0_0_0/0.5)] backdrop-blur-md md:top-4 md:left-4 md:px-4 md:py-2.5 md:text-xl"
	>
		<span>maxyframes</span>
		<span class="mt-1.5 block h-px w-8 animate-draw-rule bg-white" aria-hidden="true"></span>
	</a>
</header>
