<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { exifSummary } from '#lib/features/photos/index.ts';
	import { UploadDropzone } from '#lib/features/upload/index.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const inputClass =
		'border-b border-white/20 bg-transparent py-2 text-white outline-none focus:border-white';
	const buttonClass =
		'border border-white/30 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white hover:text-black';

	// Which photo's Details form is open (one at a time keeps the list calm).
	let openDetails = $state<string | null>(null);

	/** `datetime-local` value for a stored date, in UTC like everything else that shows dates. */
	const dateInputValue = (date?: Date) => (date ? date.toISOString().slice(0, 16) : '');

	const fieldLabel = 'grid gap-1 text-xs text-zinc-400';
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
				<li class="py-3">
					<div class="flex items-center gap-4">
						<img
							src={photo.thumbSrc}
							alt=""
							width="64"
							height="48"
							loading="lazy"
							class="h-12 w-16 shrink-0 object-cover"
						/>
						<div class="min-w-0 flex-1">
							<form
								method="POST"
								action="?/renamePhoto"
								use:enhance={() =>
									({ update }) =>
										update({ reset: false })}
								class="flex items-center gap-3"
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
							<p class="mt-1 truncate font-mono text-xs text-zinc-400">
								{exifSummary(photo.exif) || 'No camera data'}
							</p>
						</div>
						<button
							type="button"
							aria-expanded={openDetails === photo.id}
							onclick={() => (openDetails = openDetails === photo.id ? null : photo.id)}
							class="text-xs text-zinc-400 hover:text-white"
						>
							{openDetails === photo.id ? 'Close' : 'Details'}
						</button>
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
					</div>

					{#if openDetails === photo.id}
						<!-- Fill in or fix what the file didn't record. A blank field clears it. -->
						<form
							method="POST"
							action="?/updatePhotoDetails"
							use:enhance={() =>
								async ({ result, update }) => {
									await update({ reset: false });
									if (result.type === 'success') openDetails = null;
								}}
							class="mt-4 grid gap-4 pl-20 sm:grid-cols-2 lg:grid-cols-4"
						>
							<input type="hidden" name="photoId" value={photo.id} />
							<label class="{fieldLabel} sm:col-span-2">
								Title
								<input name="title" maxlength="120" value={photo.title} class={inputClass} />
							</label>
							<label class={fieldLabel}>
								Camera
								<input
									name="camera"
									maxlength="120"
									value={photo.exif.camera ?? ''}
									placeholder="Fujifilm X100V"
									class={inputClass}
								/>
							</label>
							<label class={fieldLabel}>
								Lens
								<input
									name="lens"
									maxlength="120"
									value={photo.exif.lens ?? ''}
									placeholder="23mm f/2"
									class={inputClass}
								/>
							</label>
							<label class={fieldLabel}>
								Focal length (mm)
								<input
									name="focalLength"
									type="number"
									min="0"
									step="any"
									value={photo.exif.focalLength ?? ''}
									class={inputClass}
								/>
							</label>
							<label class={fieldLabel}>
								Aperture (ƒ)
								<input
									name="aperture"
									type="number"
									min="0"
									step="any"
									value={photo.exif.aperture ?? ''}
									class={inputClass}
								/>
							</label>
							<label class={fieldLabel}>
								Shutter (s)
								<input
									name="shutterSpeed"
									maxlength="20"
									value={photo.exif.shutterSpeed ?? ''}
									placeholder="1/250"
									class={inputClass}
								/>
							</label>
							<label class={fieldLabel}>
								ISO
								<input
									name="iso"
									type="number"
									min="1"
									step="1"
									value={photo.exif.iso ?? ''}
									class={inputClass}
								/>
							</label>
							<label class="{fieldLabel} sm:col-span-2">
								Date taken (UTC)
								<input
									name="takenAt"
									type="datetime-local"
									value={dateInputValue(photo.exif.takenAt)}
									class="{inputClass} [color-scheme:dark]"
								/>
							</label>
							<div class="flex items-end gap-4 sm:col-span-2">
								<button type="submit" class={buttonClass}>Save details</button>
								{#if form && 'error' in form}
									<span class="text-xs text-red-400" role="alert">{form.error}</span>
								{/if}
							</div>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-4 text-zinc-400">No photos yet. Drop some above.</p>
	{/if}
</section>
