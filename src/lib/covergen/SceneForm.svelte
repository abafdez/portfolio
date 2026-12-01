<!--
	A post's titles and scene, saved to the list of covers to make (content/covers.yaml),
	even if it has a cover: a new scene is for a new one. With a base machine, the titles are
	enough. Made again ({#key}) for each post.
-->
<script lang="ts">
	import { sceneText, type Bases, type Scene } from '../../../scripts/covers/scene.ts';

	interface Props {
		scene?: Scene;
		bases: Bases;
		// Whether it was saved.
		onsave: (scene: Scene) => Promise<boolean>;
	}

	let { scene: saved, bases, onsave }: Props = $props();

	// Every field as text, so the inputs have something to bind to.
	const filled = (scene: Scene): Required<Scene> => ({
		scene: '',
		base: '',
		object: '',
		changes: '',
		...scene
	});
	// A new post starts with the first base: it only needs its titles.
	const start = (): Scene => saved ?? { top: '', bottom: '', base: Object.keys(bases)[0] };

	let values = $state(filled(start()));
	const changed = $derived(!saved || JSON.stringify(values) !== JSON.stringify(filled(saved)));
	let saving = $state(false);

	// The base's text, with the object and changes, as a scene to edit freely.
	function editAll() {
		const scene = sceneText(values, bases);
		Object.assign(values, { scene, base: '', object: '', changes: '' });
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saving = true;
		// Shown as it was saved (a scene's line breaks become spaces), or left to fix.
		if ((await onsave($state.snapshot(values))) && saved) values = filled(saved);
		saving = false;
	}
</script>

<form onsubmit={submit}>
	<div class="titles">
		<label>Top title <input required bind:value={values.top} /></label>
		<label>Bottom title <input required bind:value={values.bottom} /></label>
	</div>
	<p class="hint">
		{values.top.length} and {values.bottom.length} characters. With the layout, up to 16 have fit the
		card. Without it, around 13 or fewer usually do.
	</p>
	<label>
		Machine
		<select bind:value={values.base}>
			<option value="">Its own scene</option>
			{#each Object.keys(bases) as name (name)}<option value={name}>Base: {name}</option>{/each}
		</select>
	</label>
	{#if values.base}
		<label>
			Bright object (optional)
			<input placeholder="cube" bind:value={values.object} />
		</label>
		<label>
			Changes (optional)
			<textarea rows="2" placeholder="The wide display shows a padlock." bind:value={values.changes}
			></textarea>
		</label>
		<p class="hint">
			<strong>The scene:</strong>
			{sceneText(values, bases)}
		</p>
		<p class="hint">
			Changes work best when they add to a part. To replace or remove one, edit the whole scene.
		</p>
		<button type="button" onclick={editAll}>Edit the whole scene</button>
	{:else}
		<label
			>Scene <textarea
				rows="7"
				required
				placeholder="The machine is a …, read from left to right. First, … Second, one single glowing {'{detail}'} …"
				bind:value={values.scene}></textarea></label
		>
		<p class="hint">
			5 or 6 parts. Write <code>{'{detail}'}</code> where the one bright object first appears.
		</p>
	{/if}
	<button disabled={!changed || saving}>Save to the list</button>
	{#if changed}<span class="hint"
			>Not saved yet. New drafts use the saved text. Saving puts the post on the list of covers to
			make.</span
		>{/if}
</form>

<style>
	form,
	label {
		display: grid;
		gap: var(--size-1);
	}

	form {
		justify-items: start;
		gap: var(--size-2);
	}

	label,
	.titles {
		inline-size: 100%;
	}

	.titles {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--size-3);
	}

	.hint {
		font-size: var(--font-size-0);
		color: var(--text-2);
	}
</style>
