<!--
	:::theme-demo[Caption] … ::: in a post: a themed cover whose theme the reader picks,
	and the image and masks it's made of. The three images inside are the cover, the neon
	mask and the detail mask. Only the demo changes colour, not the page.
	Without JavaScript the three images show, one after the other.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { en } from '#lib/i18n/en.ts';
	import { es } from '#lib/i18n/es.ts';
	import { palettes } from '#lib/palettes.ts';
	import { markdownLocale, markdownMedia } from '../context.ts';
	import { readImages } from './images.ts';

	let { images, label }: { images: string; label?: Snippet } = $props();

	const id = $props.id();
	const t = { en, es }[markdownLocale()];
	const media = markdownMedia();
	const [cover, neon, detail] = $derived(readImages(images));

	const views = ['result', 'cover', 'neon', 'detail'] as const;
	const viewNames = {
		result: t.themeDemoResult,
		cover: t.themeDemoCover,
		neon: t.themeDemoNeon,
		detail: t.themeDemoDetail
	};
	let palette = $state(palettes[0].id);
	let view = $state<(typeof views)[number]>('result');
	// Each press makes a new layer ({#key}), which starts its animation again.
	let plays = $state(0);

	const colours = $derived(palettes.find(({ id }) => id === palette)!.cover);
</script>

<figure class="theme-demo">
	<div
		class="themed-cover"
		data-demo={view}
		style:--cover-neon={colours.neon}
		style:--cover-detail={colours.detail}
		style:--neon-mask="url({media().url('', neon.src)})"
		style:--detail-mask="url({media().url('', detail.src)})"
	>
		<enhanced:img src={media().picture('', cover.src)} alt={cover.alt} loading="lazy" />
		<span class="cover-neon"></span>
		<span class="cover-detail"></span>
		{#key plays}
			{#if plays}<span class="cover-glow"></span>{/if}
		{/key}
	</div>

	<div class="theme-demo-controls">
		<fieldset>
			<legend>{t.themeDemoTheme()}</legend>
			{#each palettes as option (option.id)}
				<label>
					<input type="radio" name="{id}-theme" value={option.id} bind:group={palette} />
					{option.name}
				</label>
			{/each}
		</fieldset>
		<fieldset>
			<legend>{t.themeDemoView()}</legend>
			{#each views as option (option)}
				<label>
					<input type="radio" name="{id}-view" value={option} bind:group={view} />
					{viewNames[option]()}
				</label>
			{/each}
		</fieldset>
		<button
			type="button"
			onclick={() => {
				view = 'result';
				plays += 1;
			}}>{t.themeDemoGlow()}</button
		>
	</div>

	<noscript>
		{#each [neon, detail] as mask (mask.src)}
			<img src={media().url('', mask.src)} alt={mask.alt} loading="lazy" />
		{/each}
	</noscript>

	{#if label}<figcaption>{@render label()}</figcaption>{/if}
</figure>
