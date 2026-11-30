<!--
	Two images on top of each other and a slider: A shows up to the line, B after it.
	Used by :::image-slider and :::image-picker; styles in global.css (.image-slider).
	The slider is a real range input, invisible over the images, so the keyboard, touch
	and screen readers work without any code of ours; the line and its handle are drawn
	under it. Without JavaScript both images show, one after the other.
-->
<script lang="ts">
	import { en } from '#lib/i18n/en.ts';
	import { es } from '#lib/i18n/es.ts';
	import { markdownLocale, markdownMedia } from '../context.ts';
	import type { BlockImage } from './images.ts';

	let { a, b }: { a: BlockImage; b: BlockImage } = $props();

	const t = { en, es }[markdownLocale()];
	const media = markdownMedia();
	let at = $state(50);
</script>

{#snippet layer(image: BlockImage)}
	<enhanced:img
		src={media().picture('', image.src)}
		alt={image.alt}
		sizes="(min-width: 60rem) 60rem, 100vw"
		loading="lazy"
	/>
{/snippet}

<div class="image-slider" style:--at="{at}%">
	<div class="image-slider-stage">
		<div class="image-slider-a">{@render layer(a)}</div>
		<div class="image-slider-b">{@render layer(b)}</div>
		<span class="image-slider-line" aria-hidden="true"></span>
		<input
			type="range"
			min="0"
			max="100"
			bind:value={at}
			aria-label={t.imageSliderLabel()}
			aria-valuetext={t.imageSliderValue(at)}
		/>
	</div>
	<p class="image-slider-labels">
		<span><strong>A</strong> {a.label}</span>
		<span><strong>B</strong> {b.label}</span>
	</p>
</div>
