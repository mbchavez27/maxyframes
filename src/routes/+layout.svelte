<script lang="ts">
	import '@fontsource-variable/bricolage-grotesque';
	import '@fontsource-variable/public-sans';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import Navbar from '#lib/components/frame/Navbar.svelte';
	import ContactBand from '#lib/components/frame/ContactBand.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>maxyframes</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-background">
	<Navbar />
	<main class="flex-1 pb-16">
		{@render children()}
	</main>
	<ContactBand />
</div>
