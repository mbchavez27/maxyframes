<script lang="ts">
	interface Props {
		number: string;
		title: string;
		divider?: boolean;
	}
	let { number, title, divider = true }: Props = $props();
</script>

<div class={['pt-10 pb-4', divider && 'border-t border-primary/15']}>
	<h2 class="font-display text-lg font-semibold text-white md:text-xl">
		<span class="mr-2 text-zinc-500 tabular-nums">{number}</span>{title}
	</h2>
</div>
