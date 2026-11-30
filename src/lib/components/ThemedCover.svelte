<!--
	A cover that follows the colour theme. The image is already painted in the default
	theme's colours; when the theme is another one, two masks (scripts/covers/masks.ts)
	say where its light is, and a layer in the theme's colour goes over each.
	Without masks (older covers), it only wraps the image.
	The styles are in global.css (.themed-cover): the CMS preview needs them there.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Light } from '#lib/covers.ts';

	interface Props {
		light?: Light;
		// When the neon glows, twice: once the page shows, or when its card is pointed at.
		glow: 'load' | 'hover';
		children: Snippet; // the image
	}

	let { light, glow, children }: Props = $props();
</script>

<!-- data-theme="dark": the covers are always dark, so inside one the tokens are the
     theme's dark ones (tokens.css sets them again on any [data-theme]). -->
{#if light}
	<span
		class="themed-cover"
		data-theme="dark"
		data-glow={glow}
		style:--neon-mask="url({light.neon})"
		style:--detail-mask="url({light.detail})"
	>
		{@render children()}
		<span class="cover-neon"></span>
		<span class="cover-detail"></span>
		<span class="cover-glow"></span>
	</span>
{:else}
	{@render children()}
{/if}
