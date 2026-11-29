<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { formatExposure } from '#lib/features/photos/index.ts';
	import { UploadDropzone } from '#lib/features/upload/index.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const inputClass =
		'border-b border-white/20 bg-transparent py-2 text-white outline-none focus:border-white';
	const buttonClass =
		'border border-white/30 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white hover:text-black';

	const cameraSummary = (exif: (typeof data.album.photos)[number]['exif']) =>
		[exif.camera, formatExposure(exif)].filter(Boolean).join(' · ');
</script>

<svelte:head>
	<title>{data.album.title} · Content Management System</title>
</svelte:head>

<section class="page-container py-8 font-body text-sm font-light">
	<div class="flex items-center justify-between gap-4 text-xs">
		<a href={resolve('/admin')} class="text-zinc-400 transition-colors hover:text-white">
			← Albums
		</a>
		<a
			href={resolve('/albums/[slug]', { slug: data.album.slug })}
			class="text-zinc-400 transition-colors hover:text-white"
		>
			View album ↗
		</a>
	</div>

	<h1 class="mt-4 font-display text-lg font-medium text-white">{data.album.title}</h1>

	<!-- Album details -->
	<form
		method="POST"
		action="?/update"
		use:enhance={() =>
			({ update }) =>
				update({ reset: false })}
		class="mt-6 grid max-w-2xl gap-5"
	>
		<label class="grid gap-1.5">
			<span class="text-xs text-zinc-400">Title</span>
			<input name="title" required maxlength="80" value={data.album.title} class={inputClass} />
		</label>
		<label class="grid gap-1.5">
			<span class="text-xs text-zinc-400">Description</span>
			<textarea name="description" maxlength="300" rows="2" class="resize-none {inputClass}"
				>{data.album.description}</textarea
			>
		</label>
		<div class="flex items-center gap-4">
			<button type="submit" class={buttonClass}>Save details</button>
			{#if form && 'saved' in form}
				<span class="text-xs text-zinc-400" role="status">Saved</span>
			{:else if form && 'error' in form}
				<span class="text-xs text-red-400" role="alert">{form.error}</span>
			{/if}
		</div>
	</form>

	<!-- Upload -->
	<h2 class="mt-12 font-display text-base font-medium text-white">Add photos</h2>
	<div class="mt-4">
		<UploadDropzone albumId={data.album.id} />
	</div>

	<!-- Photos already in the album -->
	<h2 class="mt-12 font-display text-base font-medium text-white">
		Photos <span class="font-light text-zinc-400 tabular-nums">({data.album.photos.length})</span>
	</h2>
	{#if data.album.photos.length > 0}
		<ul class="mt-4 divide-y divide-white/10 border-t border-white/10">
			{#each data.album.photos as photo (photo.id)}
				<li class="flex flex-wrap items-center gap-4 py-3">
					<img
						src={photo.thumbSrc}
						alt=""
						width="64"
						height="48"
						loading="lazy"
						class="h-12 w-16 object-cover"
					/>
					<form
						method="POST"
						action="?/renamePhoto"
						use:enhance={() =>
							({ update }) =>
								update({ reset: false })}
						class="flex min-w-0 flex-1 items-center gap-3"
					>
						<input type="hidden" name="photoId" value={photo.id} />
						<input
							name="title"
							maxlength="120"
							value={photo.title}
							placeholder="Untitled"
							aria-label="Photo title"
							class="min-w-0 flex-1 {inputClass} py-1"
						/>
						<button type="submit" class="text-xs text-zinc-400 hover:text-white">Save</button>
					</form>
					<span class="hidden font-mono text-xs text-zinc-400 md:inline">
						{cameraSummary(photo.exif)}
					</span>
					<form
						method="POST"
						action="?/deletePhoto"
						use:enhance={({ cancel }) => {
							if (!confirm('Delete this photo? This cannot be undone.')) cancel();
						}}
					>
						<input type="hidden" name="photoId" value={photo.id} />
						<button type="submit" class="text-xs text-zinc-400 hover:text-red-400">Delete</button>
					</form>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-4 text-zinc-400">No photos yet. Drop some above.</p>
	{/if}
</section>
