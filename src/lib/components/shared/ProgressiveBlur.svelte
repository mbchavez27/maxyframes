<script lang="ts">
	/** Which edge the blur is strongest at; it fades out toward the opposite edge. */
	let { edge }: { edge: 'top' | 'bottom' } = $props();
</script>

<!-- Stacked blurs: each is stronger but masked to a shorter band at `edge`, so the blur ramps down
     smoothly instead of ending in a hard line. Fills its positioned parent; purely decorative. -->
<div
	class="pointer-events-none absolute inset-0"
	style:--fade-direction={edge === 'top' ? 'to bottom' : 'to top'}
	aria-hidden="true"
>
	<div class="layer layer-1"></div>
	<div class="layer layer-2"></div>
	<div class="layer layer-3"></div>
	<div class="layer layer-4"></div>
</div>

<style>
	.layer {
		position: absolute;
		inset: 0;
	}

	.layer-1 {
		backdrop-filter: blur(1px);
		mask-image: linear-gradient(var(--fade-direction), black 0%, black 60%, transparent 100%);
	}

	.layer-2 {
		backdrop-filter: blur(3px);
		mask-image: linear-gradient(var(--fade-direction), black 0%, black 50%, transparent 85%);
	}

	.layer-3 {
		backdrop-filter: blur(6px);
		mask-image: linear-gradient(var(--fade-direction), black 0%, black 30%, transparent 65%);
	}

	.layer-4 {
		backdrop-filter: blur(12px);
		mask-image: linear-gradient(var(--fade-direction), black 0%, black 15%, transparent 45%);
	}
</style>
