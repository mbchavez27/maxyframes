<script lang="ts">
	import ProgressiveBlur from '#lib/components/shared/ProgressiveBlur.svelte';
	import { contactLinks, correspondent, opensInNewTab } from '#lib/config/contact.ts';
</script>

<!-- The closing contact band, mirroring the navbar: a progressive blur rises out of it and melts into
     the page above, with no hard edge. Content is centred, like the wordmark. -->
<footer class="relative bg-black">
	<div class="pointer-events-none absolute inset-x-0 bottom-full h-24" aria-hidden="true">
		<ProgressiveBlur edge="bottom" />
		<div class="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent"></div>
	</div>

	<h2 class="sr-only">Contact</h2>
	<address class="flex flex-col items-center gap-3 page-container py-12 text-center not-italic">
		<div>
			<p class="font-display font-medium text-white">{correspondent.name}</p>
			<p class="mt-0.5 font-body text-sm font-light text-zinc-400">
				{correspondent.role} · {correspondent.location}
			</p>
		</div>

		<ul class="flex flex-wrap justify-center gap-x-6 gap-y-1">
			{#each contactLinks as link (link.label)}
				<li>
					<!-- eslint-disable svelte/no-navigation-without-resolve -- contact links are external or mailto, never app routes -->
					<a
						href={link.href}
						target={opensInNewTab(link) ? '_blank' : undefined}
						rel="noreferrer"
						class="font-body text-sm font-light text-zinc-400 transition-colors duration-200 hover:text-white"
					>
						{link.value}
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</li>
			{/each}
		</ul>
	</address>
</footer>
