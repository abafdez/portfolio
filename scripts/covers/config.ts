// Reads covers.yaml (next to this file: the style and settings, not the posts' scenes)
// and turns a scene into the prompt Krea gets.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { Layout } from './layout.ts';
import { pick, sceneText, type Bases, type Scene } from './scene.ts';

// Where a colour is in OKLCH, so masks.ts can find it: its hues, the softness of the edges
// (in degrees), and the chroma at which it starts counting and counts fully.
export type Range = { hue: [number, number]; soft: number; chroma: [number, number] };
export type Colours = {
	neon: string;
	detail: string;
	masks: { neon: Range; detail: Range };
};
export type Config = {
	settings: {
		model: string;
		steps: number;
		cfg: number;
		width: number;
		height: number;
		colours: string;
		// The default theme's neon and detail, as sRGB: cover.avif is painted with them.
		theme: { neon: [number, number, number]; detail: [number, number, number] };
		memory: { margin: number; model: number; encoder: number };
		encoder: string;
		layout: Layout;
		// Who made the model. Its file and hash come from each image.
		credits: { name: string; by: string; url: string; licence: string };
	};
	colours: Record<string, Colours>;
	style: { before: string; machine: string; titles: string; background: string };
	bases: Bases;
};

const configFile = new URL('./covers.yaml', import.meta.url);

// Reads the file each time: the picker page runs for hours, and the file changes.
export const loadConfig = (): Config => parse(readFileSync(configFile, 'utf8'));
export const config = loadConfig();

export function promptFor(cover: Scene, colours: string, from = config): string {
	const { top, bottom } = cover;
	const { neon, detail } = pick(from.colours, colours, 'colour pair');
	const { before, machine, titles, background } = from.style;
	const words: Record<string, string> = { top, bottom, neon, detail };
	return [before, sceneText(cover, from.bases), machine, titles, background]
		.join(' ')
		.replace(/\{(\w+)\}/g, (_, name: string) => {
			if (!Object.hasOwn(words, name))
				throw new Error(`covers.yaml: {${name}} isn't one of ${Object.keys(words)}`);
			return words[name];
		});
}
