<script lang="ts">
	import { dev } from '$app/env';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
	<title>Studio · maxyframes</title>
</svelte:head>

<!-- Who is signed in, and the way out. Signing in happens on Cloudflare Access before this page. -->
<div
	class="flex items-center justify-center gap-4 page-container pt-20 font-body text-xs font-light text-zinc-400"
>
	<span>Signed in as {data.adminEmail}</span>
	{#if !dev}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- Cloudflare Access endpoint, not an app route -->
		<a href="/cdn-cgi/access/logout" class="transition-colors duration-200 hover:text-white">
			Sign out
		</a>
	{/if}
</div>

{@render children()}
