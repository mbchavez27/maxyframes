<script lang="ts">
	interface Props {
		title: string;
	}
	let { title }: Props = $props();
</script>

<div class="mb-3 animate-reveal-on-load page-container pt-10">
	<h1 class="font-display text-2xl leading-snug font-semibold text-zinc-900 md:text-3xl">
		{title}
	</h1>
</div>
