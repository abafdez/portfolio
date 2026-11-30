// Reads covers.yaml and turns a post's scene into the prompt Krea gets.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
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
		memory: { limit: number; model: number; encoder: number };
		encoder: string;
	};
	colours: Record<string, Colours>;
	style: { before: string; machine: string; titles: string; background: string };
	bases: Bases;
	covers: Record<string, Scene>;
};

export const configFile = new URL('./covers.yaml', import.meta.url);

// Reads the file each time: the picker page runs for hours, and the file changes.
export const loadConfig = (): Config => parse(readFileSync(configFile, 'utf8'));
export const config = loadConfig();

export function promptFor(slug: string, colours: string, from = config): string {
	const cover = pick(from.covers, slug, 'cover');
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

// covers.yaml with one scene changed or added. Only that scene's lines are replaced: writing
// the whole file back from its data would wrap every other line again.
export function withScene(yaml: string, slug: string, cover: Scene): string {
	const { top, bottom, scene, base, object, changes } = cover;
	// Only the fields it uses, and only the ones with text.
	const fields = Object.entries(
		base ? { top, bottom, base, object, changes } : { top, bottom, scene }
	)
		.map(([name, text = '']) => [name, text.replace(/\s+/g, ' ').trim()])
		.filter(([, text]) => text);
	const lines = fields.map(([name, text]) =>
		name === 'scene' ? `    scene: >-\n      ${text}` : `    ${name}: ${JSON.stringify(text)}`
	);
	const block = [`  ${slug}:`, ...lines, ''].join('\n');
	// The post's line, and the lines indented under it.
	const old = new RegExp(`^  ${slug}:\\n(?:    .*\\n)*`, 'm');
	// covers: is the file's last part, so a new scene goes at the end.
	const out = old.test(yaml) ? yaml.replace(old, () => block) : `${yaml.trimEnd()}\n${block}`;
	// Read back, to be sure that only this scene is different.
	const [before, after]: Config[] = [parse(yaml), parse(out)];
	const others = ({ covers, ...rest }: Config) =>
		JSON.stringify([rest, { ...covers, [slug]: undefined }]);
	const saved = JSON.stringify(after.covers[slug]) === JSON.stringify(Object.fromEntries(fields));
	if (others(before) !== others(after) || !saved)
		throw new Error(`covers.yaml wouldn't be right with that scene, so it wasn't saved`);
	return out;
}
