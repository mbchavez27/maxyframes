<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let saving = $state(false);
</script>

<section class="page-container py-8">
	<a
		href={resolve('/admin')}
		class="font-body text-xs font-light text-zinc-400 transition-colors hover:text-white"
	>
		← Albums
	</a>
	<h1 class="mt-4 font-display text-lg font-medium text-white">New album</h1>

	<form
		method="POST"
		use:enhance={() => {
			saving = true;
			return async ({ update }) => {
				await update();
				saving = false;
			};
		}}
		class="mt-6 grid max-w-2xl gap-5 font-body text-sm font-light"
	>
		<label class="grid gap-1.5">
			<span class="text-xs text-zinc-400">Title</span>
			<input
				name="title"
				required
				maxlength="80"
				value={form?.values?.title ?? ''}
				class="border-b border-white/20 bg-transparent py-2 text-white outline-none focus:border-white"
			/>
		</label>
		<label class="grid gap-1.5">
			<span class="text-xs text-zinc-400">Description</span>
			<textarea
				name="description"
				maxlength="300"
				rows="2"
				class="resize-none border-b border-white/20 bg-transparent py-2 text-white outline-none focus:border-white"
				>{form?.values?.description ?? ''}</textarea
			>
		</label>
		{#if form?.error}
			<p class="text-xs text-red-400" role="alert">{form.error}</p>
		{/if}
		<div>
			<button
				type="submit"
				disabled={saving}
				class="border border-white/30 px-4 py-2 text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
			>
				{saving ? 'Creating…' : 'Create album'}
			</button>
		</div>
	</form>
</section>
