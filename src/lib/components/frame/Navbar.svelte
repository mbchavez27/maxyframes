<script lang="ts">
	import { resolve } from '$app/paths';
	// TODO: hover underline, mobile menu panel (STYLE.md §3).
	const links = [
		{ href: '/photos', label: 'Photos' },
		{ href: '/albums', label: 'Albums' }
	] as const;
</script>

<header class="sticky top-0 z-50 bg-zinc-950">
	<nav class="flex h-14 items-center justify-between page-container" aria-label="Main">
		<a
			href={resolve('/')}
			class="flex flex-col font-display text-lg leading-none font-semibold tracking-tight text-white md:text-xl"
		>
			<span>maxyframes<span class="text-zinc-500" aria-hidden="true">.</span></span>
			<span class="mt-1.5 block h-px w-8 animate-draw-rule bg-white" aria-hidden="true"></span>
		</a>
		<ul class="flex gap-6">
			{#each links as link (link.href)}
				<li>
					<a
						href={resolve(link.href)}
						class="font-body text-sm font-light text-zinc-400 transition-colors duration-200 hover:text-white"
					>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
	<div class="h-px bg-zinc-800"></div>
</header>
