<!-- The options for new drafts, the command they make, and the job while it runs. -->
<script lang="ts">
	import type { DraftOptions, Job } from './types.ts';

	interface Props {
		posts: string[]; // the ones to draft
		withoutScene: string[]; // and the ones that can't be yet
		steps: number; // covers.yaml's
		busy: boolean;
		job?: Job;
		ondraft: (options: DraftOptions) => void;
		onstop: () => void;
		onfree: () => void;
	}

	let { posts, withoutScene, steps: usual, busy, job, ondraft, onstop, onfree }: Props = $props();

	let seeds = $state(4);
	let seedMode = $state<'next' | 'random' | 'from'>('next');
	let first = $state(6001);
	// svelte-ignore state_referenced_locally
	let steps = $state(usual);
	let layout = $state(true);
	let keep = $state(false);
	let free = $state(true);

	// A random start, picked once, so the command shown is the one that runs.
	const randomSeed = () => 10_000 + Math.floor(Math.random() * 980_000);
	let random = $state(randomSeed());
	const from = $derived(seedMode === 'next' ? 'next' : seedMode === 'random' ? random : first);

	const total = $derived(posts.length * (seeds || 0));
	const minutes = $derived(Math.ceil((total * 20 + (keep ? 0 : 100)) / 60));
	const command = $derived(
		[
			`pnpm covers draft ${posts.join(' ')} --seeds ${seeds} --from ${from}`,
			steps !== usual && `--steps ${steps}`,
			!layout && '--no-layout',
			keep && '--keep',
			free && '--free'
		]
			.filter(Boolean)
			.join(' ')
	);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		ondraft({ posts, seeds, from, steps, layout, keep, free });
		random = randomSeed();
	}
</script>

<form onsubmit={submit}>
	<p>
		{#if posts.length}
			<strong>{total} drafts</strong>: {posts.length}
			{posts.length === 1 ? 'post' : 'posts'} × {seeds}, about {minutes} min
		{:else}
			No posts to draft
		{/if}
	</p>
	{#if withoutScene.length}
		<p class="hint">
			{withoutScene.length}
			{withoutScene.length === 1 ? 'post needs' : 'posts need'} a scene first: {withoutScene.join(
				', '
			)}
		</p>
	{/if}

	<div class="options">
		<label
			>Drafts for each post <input
				type="number"
				min="1"
				max="20"
				required
				bind:value={seeds}
			/></label
		>
		<label>
			Seeds
			<select bind:value={seedMode}>
				<option value="next">Next free ones</option>
				<option value="random">Random</option>
				<option value="from">Starting from…</option>
			</select>
		</label>
		{#if seedMode === 'from'}
			<label
				>First seed <input type="number" min="1" max="999999" required bind:value={first} /></label
			>
		{/if}
		<label>Steps <input type="number" min="1" max="50" required bind:value={steps} /></label>
	</div>
	<label class="check">
		<input type="checkbox" bind:checked={layout} /> Start from the layout, so it fits the card
	</label>
	<label class="check">
		<input type="checkbox" bind:checked={keep} /> Krea is already loaded: skip the reload and the first
		memory check
	</label>
	<label class="check">
		<input type="checkbox" bind:checked={free} /> Free the memory at the end
	</label>

	{#if posts.length}
		<details>
			<summary>The same command for a terminal</summary>
			<code class="command">{command}</code>
		</details>
	{/if}

	<div class="buttons">
		<button class="main" disabled={busy || !posts.length}>Make {total} drafts</button>
		<button type="button" disabled={busy} onclick={onfree}>Free the memory</button>
		{#if job?.running}<button type="button" onclick={onstop}>Stop</button>{/if}
	</div>
</form>

{#if busy && !job?.running}
	<p>Drafts are being made from a terminal. They show up here as they're finished.</p>
{/if}
{#if job}
	<section aria-label="Last command">
		<p role="status">
			{job.running ? 'Running' : job.failed ? 'It stopped with a problem' : 'Finished'}:
			{job.log.findLast((line) => /^\d+\/\d+ /.test(line)) ?? ''}
		</p>
		<!-- The newest line stays in sight. -->
		<pre
			{@attach (pre) => {
				void job.log.length;
				pre.scrollTop = pre.scrollHeight;
			}}>{job.log.filter((line) => !line.startsWith('Compare them')).join('\n')}</pre>
	</section>
{/if}

<style>
	form {
		display: grid;
		gap: var(--size-2);
	}

	.options,
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--size-3);
	}

	.options label {
		display: grid;
		gap: var(--size-1);
	}

	.options input {
		inline-size: 8rem;
	}

	.check {
		display: flex;
		align-items: baseline;
		gap: var(--size-2);
	}

	.hint {
		font-size: var(--font-size-0);
		color: var(--text-2);
	}

	.command {
		display: block;
		overflow-wrap: anywhere;
		user-select: all;
	}

	section {
		margin-block-start: var(--size-3);
	}

	pre {
		max-block-size: 14rem;
		margin-block-start: var(--size-2);
		padding: var(--size-3);
		overflow: auto;
		border-radius: var(--radius-2);
		background: var(--surface-2);
		font-size: var(--font-size-0);
		white-space: pre-wrap;
	}
</style>
