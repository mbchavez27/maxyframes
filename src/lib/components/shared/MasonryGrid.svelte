<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<!-- Edge-to-edge photo wall: CSS columns keep each photo at its own aspect ratio. -->
<div class="columns-1 gap-1 sm:columns-2 lg:columns-3 [&>*]:mb-1 [&>*]:break-inside-avoid">
	{@render children()}
</div>
