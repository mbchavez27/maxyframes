<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { onDestroy } from 'svelte';
	import { exifSummary } from '#lib/features/photos/index.ts';
	import { uploadExifSchema, type UploadMetaInput } from '../schemas/upload.schema';
	import { extractExif } from '../services/extract-exif.service';
	import { resizeImage } from '../services/resize-image.service';
	import { uploadPhoto } from '../services/upload-photo.service';

	let { albumId }: { albumId: string } = $props();

	const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'] as const;
	type AcceptedType = (typeof ACCEPTED)[number];
	const CONCURRENCY = 2;

	type Item = {
		key: string;
		file: File;
		preview: string;
		status: 'queued' | 'preparing' | 'uploading' | 'done' | 'error';
		progress: number;
		/** What the file's metadata says, shown as soon as it's read. */
		found?: string;
		error?: string;
	};

	let items = $state<Item[]>([]);
	let dragging = $state(false);
	let input: HTMLInputElement;

	const active = $derived(
		items.filter((item) => item.status === 'preparing' || item.status === 'uploading')
	);
	const busy = $derived(active.length > 0 || items.some((item) => item.status === 'queued'));

	const isAccepted = (type: string): type is AcceptedType =>
		(ACCEPTED as readonly string[]).includes(type);

	function add(files: FileList | null) {
		if (!files) return;
		for (const file of files) {
			items.push({
				key: crypto.randomUUID(),
				file,
				preview: URL.createObjectURL(file),
				status: isAccepted(file.type) ? 'queued' : 'error',
				progress: 0,
				...(!isAccepted(file.type) && { error: 'Format not supported, export as JPEG' })
			});
		}
		pump();
	}

	function pump() {
		while (active.length < CONCURRENCY) {
			const next = items.find((item) => item.status === 'queued');
			if (!next) break;
			void send(next);
		}
		if (!busy && items.some((item) => item.status === 'done')) void finishBatch();
	}

	async function send(item: Item) {
		const type = item.file.type;
		if (!isAccepted(type)) return;
		item.status = 'preparing';
		try {
			// Metadata first (fast), so it shows while the photo is resized and uploaded.
			const exif = await extractExif(item.file);
			const shown = uploadExifSchema.safeParse(exif);
			item.found = (shown.success && exifSummary(shown.data)) || 'No camera data in file';
			const sized = await resizeImage(item.file);
			const meta: UploadMetaInput = {
				title: '',
				width: sized.width,
				height: sized.height,
				originalType: type,
				exif
			};
			item.status = 'uploading';
			await uploadPhoto(
				albumId,
				{ original: item.file, display: sized.display, thumb: sized.thumb },
				meta,
				(fraction) => (item.progress = fraction)
			);
			item.status = 'done';
		} catch (cause) {
			item.status = 'error';
			item.error = cause instanceof Error ? cause.message : 'Upload failed';
		}
		pump();
	}

	/** Once nothing is in flight, refresh the album's photo list and clear the finished rows. */
	async function finishBatch() {
		await invalidateAll();
		for (const item of items.filter((item) => item.status === 'done')) {
			URL.revokeObjectURL(item.preview);
		}
		items = items.filter((item) => item.status !== 'done');
	}

	function retry(item: Item) {
		if (!isAccepted(item.file.type)) return;
		item.status = 'queued';
		item.progress = 0;
		item.error = undefined;
		pump();
	}

	function dismiss(item: Item) {
		URL.revokeObjectURL(item.preview);
		items = items.filter((other) => other.key !== item.key);
	}

	onDestroy(() => items.forEach((item) => URL.revokeObjectURL(item.preview)));

	const statusText = (item: Item) =>
		item.status === 'queued'
			? 'Waiting'
			: item.status === 'preparing'
				? 'Preparing'
				: item.status === 'uploading'
					? `${Math.round(item.progress * 100)}%`
					: item.status === 'done'
						? 'Uploaded'
						: (item.error ?? 'Failed');
</script>

<!-- Drop photos (or click to choose). Each is resized in the browser, then uploaded two at a time. -->
<div>
	<button
		type="button"
		onclick={() => input.click()}
		ondragover={(event) => {
			event.preventDefault();
			dragging = true;
		}}
		ondragleave={() => (dragging = false)}
		ondrop={(event) => {
			event.preventDefault();
			dragging = false;
			add(event.dataTransfer?.files ?? null);
		}}
		class={[
			'flex w-full flex-col items-center justify-center gap-1 border border-dashed py-12 font-body text-sm font-light transition-colors',
			dragging
				? 'border-white bg-white/5 text-white'
				: 'border-white/25 text-zinc-400 hover:border-white/60'
		]}
	>
		<span class="text-white">Drop photos here</span>
		<span class="text-xs">or click to choose · JPEG, PNG or WebP</span>
	</button>
	<input
		bind:this={input}
		type="file"
		accept={ACCEPTED.join(',')}
		multiple
		class="hidden"
		onchange={(event) => {
			add(event.currentTarget.files);
			event.currentTarget.value = '';
		}}
	/>

	{#if items.length > 0}
		<ul class="mt-4 divide-y divide-white/10 font-body text-sm font-light" aria-live="polite">
			{#each items as item (item.key)}
				<li class="flex items-center gap-4 py-3">
					<img src={item.preview} alt="" class="h-12 w-16 object-cover" />
					<span class="min-w-0 flex-1">
						<span class="block truncate text-zinc-300">{item.file.name}</span>
						{#if item.found}
							<span class="block truncate font-mono text-xs text-zinc-400">{item.found}</span>
						{/if}
					</span>
					<span
						class={[
							'font-mono text-xs tabular-nums',
							item.status === 'error'
								? 'text-red-400'
								: item.status === 'done'
									? 'text-white'
									: 'text-zinc-400'
						]}
					>
						{statusText(item)}
					</span>
					{#if item.status === 'error'}
						{#if isAccepted(item.file.type)}
							<button
								type="button"
								onclick={() => retry(item)}
								class="text-xs text-zinc-300 hover:text-white"
							>
								Retry
							</button>
						{/if}
						<button
							type="button"
							onclick={() => dismiss(item)}
							class="text-xs text-zinc-400 hover:text-white"
						>
							Dismiss
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
