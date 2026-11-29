<script lang="ts">
	import { dev } from '$app/env';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
	<title>Content Management System · maxyframes</title>
</svelte:head>

<!-- Content Management System bar: plain, full width. Signing in happens on Cloudflare Access before this page. -->
<div
	class="flex items-center justify-between gap-4 border-b border-white/10 page-container pt-24 pb-4 font-body text-sm font-light"
>
	<span class="font-display font-medium text-white">Content Management System</span>
	<span class="flex items-center gap-4 text-xs text-zinc-400">
		<span>{data.adminEmail}</span>
		{#if !dev}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- Cloudflare Access endpoint, not an app route -->
			<a href="/cdn-cgi/access/logout" class="transition-colors duration-200 hover:text-white">
				Sign out
			</a>
		{/if}
	</span>
</div>

{@render children()}
