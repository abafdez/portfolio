<!--
	Asks for the cover's alt text before using a draft: the site needs it in every language
	the post has. A native <dialog>: Escape closes it, and focus goes back by itself.
-->
<script lang="ts">
	import { draftPicture, writeAlt } from './api.ts';
	import type { Alt, Draft, Post } from './types.ts';

	interface Props {
		post: Post;
		draft: Draft;
		// Resolves once it's saved, or throws what went wrong.
		onuse: (alt: Alt) => Promise<void>;
		onclose: () => void;
	}

	let { post, draft, onuse, onclose }: Props = $props();

	// A cover from this page has the same scene, so its text is a good start. An older
	// one shows something else: its text is only shown below, to look at.
	// svelte-ignore state_referenced_locally
	const keep = post.used !== undefined;
	// svelte-ignore state_referenced_locally
	let en = $state(keep ? post.alt.en : '');
	// svelte-ignore state_referenced_locally
	let es = $state(keep ? (post.alt.es ?? '') : '');
	let saving = $state(false);
	let writing = $state(false);
	let problem = $state('');

	// Krea's text encoder looks at the draft and its scene (scripts/covers/alt.ts).
	async function write() {
		writing = true;
		problem = '';
		try {
			const alt = await writeAlt(post.slug, draft.seed);
			en = alt.en;
			es = alt.es ?? '';
		} catch (error) {
			problem = error instanceof Error ? error.message : String(error);
		}
		writing = false;
	}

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
		<textarea rows="3" required disabled={writing} {lang} bind:value={get, set}></textarea>
	</label>
	{#if old && !keep}<p class="old" {lang}>Now: {old}</p>{/if}
{/snippet}

<dialog {@attach (dialog) => dialog.showModal()} {onclose} aria-labelledby="use-title">
	<form onsubmit={submit}>
		<h2 id="use-title">Use draft {draft.seed}</h2>
		<img src={draftPicture(post.slug, draft, 'cover')} alt="" />
		<p>
			{post.cover
				? 'This replaces the current cover. If the old one is committed, Git still has it.'
				: "This is the post's first cover."}
			Say what the picture shows, with its title, for someone who can't see it.
		</p>
		<div class="write">
			<button type="button" disabled={writing || saving || !post.scene} onclick={write}>
				{writing ? 'Writing…' : 'Write it for me'}
			</button>
			<small role="status">
				{writing
					? 'The first one takes about 45 seconds, then about 4.'
					: 'It can make mistakes: check it against the picture.'}
			</small>
		</div>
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
			<button class="main" disabled={saving || writing}
				>{saving ? 'Saving…' : 'Use this cover'}</button
			>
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

	img {
		inline-size: 100%;
		border-radius: var(--radius-2);
	}

	.write {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--size-2);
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
