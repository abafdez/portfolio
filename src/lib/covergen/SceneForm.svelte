<!-- A post's titles and scene, saved to covers.yaml. Made again ({#key}) for each post. -->
<script lang="ts">
	import type { Scene } from '../../../scripts/covers/config.ts';

	interface Props {
		scene?: Scene;
		// Whether it was saved.
		onsave: (scene: Scene) => Promise<boolean>;
	}

	let { scene: saved, onsave }: Props = $props();

	const empty: Scene = {
		top: '',
		bottom: '',
		scene:
			'The machine is a …, with its parts read from left to right. First, … Second, … Third, one single glowing {detail} …'
	};
	// svelte-ignore state_referenced_locally
	let values = $state({ ...(saved ?? empty) });
	const changed = $derived(
		values.top !== saved?.top || values.bottom !== saved?.bottom || values.scene !== saved?.scene
	);
	let saving = $state(false);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saving = true;
		// Shown as it was saved (a scene's line breaks become spaces), or left to fix.
		if ((await onsave($state.snapshot(values))) && saved) values = { ...saved };
		saving = false;
	}
</script>

<form onsubmit={submit}>
	<div class="titles">
		<label>Top title <input required bind:value={values.top} /></label>
		<label>Bottom title <input required bind:value={values.bottom} /></label>
	</div>
	<p class="hint">
		{values.top.length} and {values.bottom.length} characters. Around 13 or fewer usually fit the card.
	</p>
	<label>Scene <textarea rows="7" required bind:value={values.scene}></textarea></label>
	<p class="hint">
		5 or 6 parts. Write <code>{'{detail}'}</code> where the one bright object first appears.
	</p>
	<button disabled={!changed || saving}>Save to covers.yaml</button>
	{#if changed}<span class="hint">Not saved yet. New drafts use the saved text.</span>{/if}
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
