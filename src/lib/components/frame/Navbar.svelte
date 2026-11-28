<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<header class="sticky top-0 z-50 bg-zinc-950">
	<nav class="flex h-14 items-center page-container" aria-label="Main">
		<a
			href={resolve('/')}
			class="flex flex-col font-display text-lg leading-none font-semibold tracking-tight text-white md:text-xl"
		>
			<span>maxyframes</span>
			<span class="mt-1.5 block h-px w-8 animate-draw-rule bg-white" aria-hidden="true"></span>
		</a>
	</nav>
	<div class="h-px bg-zinc-800"></div>
</header>
