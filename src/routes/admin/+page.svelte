<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHero from '#lib/components/shared/PageHero.svelte';

	const sections = [
		{ href: '/admin/photos', label: 'Photos' },
		{ href: '/admin/photos/new', label: 'Upload' },
		{ href: '/admin/albums', label: 'Albums' },
		{ href: '/admin/instagram', label: 'Instagram' }
	] as const;
</script>

<PageHero title="Admin" />
<nav class="page-container" aria-label="Admin">
	<ul class="divide-y divide-primary/10">
		{#each sections as section (section.href)}
			<li class="py-3.5">
				<a
					href={resolve(section.href)}
					class="font-display font-semibold text-zinc-900 hover:text-primary"
				>
					{section.label}
				</a>
			</li>
		{/each}
	</ul>
</nav>
