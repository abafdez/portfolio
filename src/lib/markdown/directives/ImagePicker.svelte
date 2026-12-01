<!--
	:::image-picker[Caption](a=1, b=2) … ::: in a post: choose A and B from the images
	inside and compare them (Slider.svelte). a and b are the first pair shown, by position.
	Two radio groups: which slot to change, then which image goes in it.
	Without JavaScript the choices can't work, so the images show as a plain gallery.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { en } from '#lib/i18n/en.ts';
	import { es } from '#lib/i18n/es.ts';
	import { markdownLocale, markdownMedia } from '../context.ts';
	import { pick, readImages, swap, type Choice, type Slot } from './images.ts';
	import Slider from './Slider.svelte';

	interface Props {
		images: string;
		a?: string;
		b?: string;
		label?: Snippet;
	}

	let { images, a = '1', b = '2', label }: Props = $props();

	const id = $props.id();
	const t = { en, es }[markdownLocale()];
	const media = markdownMedia();
	const pool = $derived(readImages(images));
	const slots: Slot[] = ['a', 'b'];

	let slot = $state<Slot>('a');
	// Starts as the post says; from then on it's the reader's.
	// svelte-ignore state_referenced_locally
	let choice = $state.raw<Choice>({ a: Number(a) - 1, b: Number(b) - 1 });
</script>

<figure class="image-picker">
	<Slider a={pool[choice.a]} b={pool[choice.b]} />

	<div class="image-picker-slots">
		<fieldset>
			<legend>{t.imagePickerSlot()}</legend>
			{#each slots as value (value)}
				<label>
					<input type="radio" name="{id}-slot" {value} bind:group={slot} />
					{value.toUpperCase()}
				</label>
			{/each}
		</fieldset>
		<button type="button" onclick={() => (choice = swap(choice))}>{t.imagePickerSwap()}</button>
	</div>

	<fieldset class="image-picker-pool">
		<legend>{t.imagePickerPool(slot.toUpperCase())}</legend>
		{#each pool as image, i (i)}
			{@const used = slots.find((name) => choice[name] === i)}
			<label>
				<input
					type="radio"
					name="{id}-image"
					value={i}
					checked={choice[slot] === i}
					onchange={() => (choice = pick(choice, slot, i))}
				/>
				<!-- alt="": the label under it is the choice's name. -->
				<enhanced:img src={media().picture('', image.src)} alt="" sizes="10rem" loading="lazy" />
				<span>{image.label}</span>
				{#if used}<strong class="image-picker-badge">{used.toUpperCase()}</strong>{/if}
			</label>
		{/each}
	</fieldset>

	{#if label}<figcaption>{@render label()}</figcaption>{/if}
</figure>
