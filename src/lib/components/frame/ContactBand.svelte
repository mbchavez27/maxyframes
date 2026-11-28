<script lang="ts">
	import { contactLinks, correspondent, opensInNewTab } from '#lib/config/contact.ts';
</script>

<!-- The closing contact band: one quiet line, who on the left, how to reach them on the right. -->
<footer class="border-t border-zinc-800 bg-zinc-950 py-10">
	<h2 class="sr-only">Contact</h2>
	<address
		class="flex flex-col gap-4 page-container not-italic sm:flex-row sm:items-end sm:justify-between"
	>
		<div>
			<p class="font-display font-semibold text-white">{correspondent.name}</p>
			<p class="mt-0.5 font-body text-sm font-light text-zinc-400">
				{correspondent.role} · {correspondent.location}
			</p>
		</div>

		<ul class="flex flex-wrap gap-x-6 gap-y-1">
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
