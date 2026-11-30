<!--
	Asks for the cover's alt text before using a draft: the site needs it in every language
	the post has. A native <dialog>: Escape closes it, and focus goes back by itself.
-->
<script lang="ts">
	import type { Post } from './types.ts';

	interface Props {
		post: Post;
		seed: number;
		// Resolves once it's saved, or throws what went wrong.
		onuse: (alt: { en: string; es?: string }) => Promise<void>;
		onclose: () => void;
	}

	let { post, seed, onuse, onclose }: Props = $props();

	// A cover from this page has the same scene, so its text is a good start. An older
	// one shows something else: its text is only shown below, to look at.
	// svelte-ignore state_referenced_locally
	const keep = post.used !== undefined;
	// svelte-ignore state_referenced_locally
	let en = $state(keep ? post.alt.en : '');
	// svelte-ignore state_referenced_locally
	let es = $state(keep ? (post.alt.es ?? '') : '');
	let saving = $state(false);
	let problem = $state('');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saving = true;
		problem = '';
		try {
			await onuse({ en, es: post.alt.es === undefined ? undefined : es });
		} catch (error) {
			problem = error instanceof Error ? error.message : String(error);
			saving = false;
		}
	}
</script>

{#snippet field(
	label: string,
	lang: string,
	old: string,
	get: () => string,
	set: (v: string) => void
)}
	<label>
		{label}
		<textarea rows="3" required {lang} bind:value={get, set}></textarea>
	</label>
	{#if old && !keep}<p class="old" {lang}>Now: {old}</p>{/if}
{/snippet}

<dialog {@attach (dialog) => dialog.showModal()} {onclose} aria-labelledby="use-title">
	<form onsubmit={submit}>
		<h2 id="use-title">Use draft {seed}</h2>
		<p>
			{post.cover
				? 'This replaces the current cover. If the old one is committed, Git still has it.'
				: "This is the post's first cover."}
			Say what the picture shows, with its title, for someone who can't see it.
		</p>
		{@render field(
			'Alt text, English',
			'en',
			post.alt.en,
			() => en,
			(v) => (en = v)
		)}
		{#if post.alt.es !== undefined}
			{@render field(
				'Alt text, Spanish',
				'es',
				post.alt.es,
				() => es,
				(v) => (es = v)
			)}
		{/if}
		<p class="problem" role="alert">{problem}</p>
		<div class="buttons">
			<button type="button" onclick={(e) => e.currentTarget.closest('dialog')?.close()}>
				Cancel
			</button>
			<button class="main" disabled={saving}>{saving ? 'Saving…' : 'Use this cover'}</button>
		</div>
	</form>
</dialog>

<style>
	dialog {
		inline-size: min(40rem, 90vw);
		margin: auto;
		padding: var(--size-5);
		border: 1px solid var(--surface-3);
		border-radius: var(--radius-3);
		background: var(--surface-1);
		color: var(--text-1);
	}

	dialog::backdrop {
		background: rgb(0 0 0 / 0.6);
	}

	form {
		display: grid;
		gap: var(--size-3);
	}

	h2 {
		font-size: var(--font-size-4);
	}

	label {
		display: grid;
		gap: var(--size-1);
	}

	.old {
		font-size: var(--font-size-0);
		color: var(--text-2);
	}

	.problem {
		color: var(--error);
	}

	.buttons {
		display: flex;
		justify-content: end;
		gap: var(--size-2);
	}
</style>
