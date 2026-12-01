// The site's colour themes. In code they're "palettes", because "theme" already means
// light or dark (data-theme, ThemeToggle); the UI calls them colour themes.
//
// A palette is a CSS file in src/lib/styles/themes/ that overrides the semantic tokens
// (tokens.css) under [data-palette='<id>'], for both light and dark. The picker
// (PalettePicker.svelte) sets data-palette on <html> and saves it; app.html puts it
// back before the first paint, so it never flashes.

export type Palette = {
	id: string;
	name: string;
	// The theme's dark --brand and --code-type: what its covers are lit with. Only for
	// a post's :::theme-demo, which shows every theme at once; real covers read the tokens.
	cover: { neon: string; detail: string };
	// Who made it, when it's someone else's: a hint on hover in the picker. The url is
	// for us (the licence notice is in the theme's CSS).
	credit?: { by: string; url: string };
};

// The first one is the site's own and needs no CSS: no data-palette means these colours.
export const palettes = [
	{
		id: 'phosphor',
		name: 'Phosphor',
		cover: { neon: 'oklch(84% 0.2 148)', detail: 'oklch(82% 0.11 190)' }
	},
	{
		id: 'tokyo-night',
		name: 'Tokyo Night',
		cover: { neon: '#7aa2f7', detail: '#0db9d7' },
		credit: { by: 'Enkia', url: 'https://github.com/enkia/tokyo-night-vscode-theme' }
	},
	{
		id: 'dracula',
		name: 'Dracula',
		cover: { neon: '#cbaaff', detail: '#8be9fd' },
		credit: { by: 'Dracula Theme', url: 'https://draculatheme.com' }
	},
	{
		id: 'catppuccin',
		name: 'Catppuccin',
		cover: { neon: '#cba6f7', detail: '#f9e2af' },
		credit: { by: 'Catppuccin', url: 'https://catppuccin.com' }
	},
	{
		id: 'rose-pine',
		name: 'Rosé Pine',
		cover: { neon: '#ebbcba', detail: '#9ccfd8' },
		credit: { by: 'Rosé Pine', url: 'https://rosepinetheme.com' }
	},
	{
		id: 'gruvbox',
		name: 'Gruvbox',
		cover: { neon: '#fe9148', detail: '#fabd2f' },
		credit: { by: 'morhetz', url: 'https://github.com/morhetz/gruvbox' }
	},
	{
		id: 'solarized',
		name: 'Solarized',
		cover: { neon: '#54b3fc', detail: '#c0941c' },
		credit: { by: 'Ethan Schoonover', url: 'https://ethanschoonover.com/solarized/' }
	}
] as const satisfies readonly Palette[];

export type PaletteId = (typeof palettes)[number]['id'];
export const defaultPalette: PaletteId = palettes[0].id;

export function isPalette(id: unknown): id is PaletteId {
	return palettes.some((palette) => palette.id === id);
}
