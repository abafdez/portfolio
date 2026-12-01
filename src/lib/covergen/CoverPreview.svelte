<!--
	A cover as the site shows it, with the site's own ThemedCover: the whole picture, or
	with `card` the square in a post's card, at its real size.
-->
<script lang="ts">
	import ThemedCover from '#lib/components/ThemedCover.svelte';
	import type { Light } from '#lib/covers.ts';

	interface Props {
		src: string;
		light?: Light;
		alt?: string;
		card?: boolean;
		grey?: boolean;
	}

	let { src, light, alt = '', card = false, grey = false }: Props = $props();
</script>

<div class="cover" class:card class:grey>
	<ThemedCover {light}><img {src} {alt} /></ThemedCover>
</div>

<style>
	.cover {
		aspect-ratio: 16 / 9;
		overflow: clip;
		border-radius: var(--radius-2);
		background: black;
	}

	.card {
		inline-size: 12rem;
		aspect-ratio: 1;
	}

	.grey {
		filter: grayscale(1);
	}

	img {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}
</style>
