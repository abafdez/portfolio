<!--
	The nav's Admin menu, in dev only (Nav.svelte): the CMS and the cover picker. They're
	Vite plugins' pages, not routes (src/lib/cms, src/lib/covergen), so the links reload
	instead of asking SvelteKit's router, and they don't use route().
	Its texts are here, not messages, so a build doesn't have them either.
-->
<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Image from '@lucide/svelte/icons/image';
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import { text } from '#lib/i18n/index.ts';

	const links = [
		{ href: '/admin', label: { en: 'Content', es: 'Contenido' }, Icon: SquarePen },
		{ href: '/covergen', label: { en: 'Covers', es: 'Portadas' }, Icon: Image }
	];
</script>

<!-- The Popover API opens and closes it, like PalettePicker: Escape or a click outside
     closes it too, and focus goes back to the button. -->
<button type="button" popovertarget="admin-menu">
	{text({ en: 'Admin', es: 'Administrar' })}
	<ChevronDown size="1em" aria-hidden="true" />
</button>

<ul id="admin-menu" popover>
	{#each links as { href, label, Icon } (href)}
		<li>
			<a {href} data-sveltekit-reload><Icon size="1em" aria-hidden="true" /> {text(label)}</a>
		</li>
	{/each}
</ul>

<style>
	button,
	a {
		display: flex;
		align-items: center;
		gap: var(--size-2);
		padding: var(--size-1) var(--size-3);
		border: none;
		border-radius: var(--radius-round);
		background: none;
		font: inherit;
		font-family: var(--font-label);
		color: var(--text-2);
		text-decoration: none;
		cursor: pointer;
	}

	button {
		anchor-name: --admin-button;
	}

	:is(button, a):hover {
		background-color: var(--surface-3);
		color: var(--text-1);
	}

	/* Under the button, and to its other side if it doesn't fit there. */
	ul {
		position-anchor: --admin-button;
		position-area: block-end span-inline-end;
		position-try-fallbacks: flip-inline;
		inset: auto;
		margin: var(--size-2) 0 0;
		padding: var(--size-2);
		border: var(--border-size-1) solid var(--surface-3);
		border-radius: var(--radius-3);
		background-color: var(--surface-2);
		box-shadow: var(--shadow-float);
		list-style: none;
	}

	/* Without anchor positioning: the top-right corner, under the header. */
	@supports not (position-area: block-end) {
		ul {
			inset: var(--header-space) var(--size-3) auto auto;
			margin: 0;
		}
	}
</style>
