<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHero from '#lib/components/shared/PageHero.svelte';

	const sections = [
		{ href: '/admin/photos', label: 'Photos' },
		{ href: '/admin/photos/new', label: 'Upload' },
		{ href: '/admin/albums', label: 'Albums' }
	] as const;
</script>

<PageHero title="Studio" centered />
<nav class="mt-8 page-container" aria-label="Studio">
	<ul class="flex flex-col items-center gap-4">
		{#each sections as section (section.href)}
			<li>
				<a
					href={resolve(section.href)}
					class="font-display text-lg font-light text-zinc-300 transition-colors duration-200 hover:text-white"
				>
					{section.label}
				</a>
			</li>
		{/each}
	</ul>
</nav>
