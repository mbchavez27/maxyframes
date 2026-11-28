<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<!-- A see-through frosted bar with the wordmark centred. The zero-height sticky rail pins it to the
     top without pushing the page down, so photos scroll underneath and show through the blur. -->
<header class="sticky top-0 z-50 h-0">
	<div
		class="flex h-14 items-center justify-center border-b border-white/10 bg-black/30 backdrop-blur-md"
	>
		<a
			href={resolve('/')}
			class="flex flex-col items-center font-display text-lg leading-none font-extralight tracking-tighter text-white drop-shadow-[0_1px_4px_rgb(0_0_0/0.5)] md:text-xl"
		>
			<span>maxyframes</span>
			<span class="mt-1.5 block h-px w-8 animate-draw-rule bg-white" aria-hidden="true"></span>
		</a>
	</div>
</header>
