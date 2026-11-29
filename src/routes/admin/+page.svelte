<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<!-- Content Management System home: every album that exists, one per row. -->
<section class="page-container py-8">
	<div class="flex items-center justify-between gap-4">
		<h1 class="font-display text-lg font-medium text-white">
			Albums <span class="font-light text-zinc-400 tabular-nums">({data.albums.length})</span>
		</h1>
		<a
			href={resolve('/admin/albums/new')}
			class="border border-white/30 px-3 py-1.5 font-body text-xs font-light text-white transition-colors hover:bg-white hover:text-black"
		>
			+ New album
		</a>
	</div>
	{#if data.samples}
		<p class="mt-2 font-body text-xs font-light text-zinc-400">
			Showing sample albums: your local database is empty. Create an album to start.
		</p>
	{/if}

	{#if data.albums.length > 0}
		<table class="mt-6 w-full text-left font-body text-sm font-light">
			<thead class="text-xs text-zinc-400">
				<tr class="border-b border-white/10">
					<th scope="col" class="w-20 py-2 font-light">Cover</th>
					<th scope="col" class="py-2 font-light">Title</th>
					<th scope="col" class="hidden py-2 font-light sm:table-cell">Slug</th>
					<th scope="col" class="py-2 text-right font-light">Photos</th>
					<th scope="col" class="py-2 text-right font-light">
						<span class="sr-only">Actions</span>
					</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-white/10">
				{#each data.albums as album (album.id)}
					<tr>
						<td class="py-3">
							{#if album.coverSrc}
								<img
									src={album.coverSrc}
									alt=""
									width="64"
									height="48"
									loading="lazy"
									class="h-12 w-16 object-cover"
								/>
							{:else}
								<div class="h-12 w-16 bg-zinc-900"></div>
							{/if}
						</td>
						<td class="py-3 text-white">
							{#if data.samples}
								{album.title}
							{:else}
								<a
									href={resolve('/admin/albums/[id]', { id: album.id })}
									class="underline-offset-4 hover:underline"
								>
									{album.title}
								</a>
							{/if}
						</td>
						<td class="hidden py-3 font-mono text-xs text-zinc-400 sm:table-cell">{album.slug}</td>
						<td class="py-3 text-right text-zinc-300 tabular-nums">{album.photoCount}</td>
						<td class="py-3 text-right">
							<a
								href={resolve('/albums/[slug]', { slug: album.slug })}
								class="text-zinc-400 transition-colors duration-200 hover:text-white"
							>
								View
							</a>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<p class="mt-6 font-body text-sm font-light text-zinc-400">
			No albums yet. Create one to start uploading.
		</p>
	{/if}
</section>
