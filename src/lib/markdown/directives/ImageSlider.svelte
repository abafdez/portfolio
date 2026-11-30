<!-- :::image-slider[Caption] … ::: in a post: the two images inside, compared (Slider.svelte). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { readImages } from './images.ts';
	import Slider from './Slider.svelte';

	let { images, label }: { images: string; label?: Snippet } = $props();
	const [a, b] = $derived(readImages(images));
</script>

<figure>
	<Slider {a} {b} />
	{#if label}<figcaption>{@render label()}</figcaption>{/if}
</figure>
