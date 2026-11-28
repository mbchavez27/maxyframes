<script lang="ts">
	import { formatExposure, formatTakenAt, type Exif } from '../domain/exif.domain';

	let { exif }: { exif: Exif } = $props();

	const exposure = $derived(formatExposure(exif));
</script>

<!-- Camera settings, one per line; anything the file did not record is left out. -->
<ul class="space-y-0.5 font-body text-sm font-light">
	{#if exif.takenAt}
		<li class="font-mono text-xs tracking-tight text-zinc-400">
			<time datetime={exif.takenAt.toISOString()}>{formatTakenAt(exif.takenAt)}</time>
		</li>
	{/if}
	{#if exif.camera}
		<li class="text-zinc-300">{exif.camera}</li>
	{/if}
	{#if exif.lens}
		<li class="text-zinc-300">{exif.lens}</li>
	{/if}
	{#if exposure}
		<li class="font-mono text-xs tracking-tight text-zinc-400 tabular-nums">{exposure}</li>
	{/if}
</ul>
