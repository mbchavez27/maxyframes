<script lang="ts">
	import '@fontsource-variable/bricolage-grotesque';
	import '@fontsource-variable/public-sans';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import Backdrop from '#lib/components/frame/Backdrop.svelte';
	import Navbar from '#lib/components/frame/Navbar.svelte';
	import ContactBand from '#lib/components/frame/ContactBand.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>maxyframes</title>
</svelte:head>

<Backdrop />
<div class="mx-auto flex min-h-screen max-w-6xl flex-col bg-white lg:shadow-2xl">
	<Navbar />
	<main class="flex-1 pb-16">
		{@render children()}
	</main>
	<ContactBand />
</div>
