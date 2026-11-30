// Reads covers.yaml and turns a post's scene into the prompt Krea gets.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export type Scene = { top: string; bottom: string; scene: string };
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
		memory: { limit: number; model: number };
	};
	colours: Record<string, Colours>;
	style: { before: string; machine: string; titles: string; background: string };
	covers: Record<string, Scene>;
};

export const configFile = new URL('./covers.yaml', import.meta.url);

// Reads the file each time: the picker page runs for hours, and the file changes.
export const loadConfig = (): Config => parse(readFileSync(configFile, 'utf8'));
export const config = loadConfig();

// An entry by its name, or an error that lists the ones there are.
export function pick<T>(list: Record<string, T>, name: string, what: string): T {
	if (!Object.hasOwn(list, name)) {
		throw new Error(
			`covers.yaml has no ${what} "${name}". It has:\n  ${Object.keys(list).join('\n  ')}`
		);
	}
	return list[name];
}

export function promptFor(slug: string, colours: string, from = config): string {
	const { top, bottom, scene } = pick(from.covers, slug, 'cover');
	const { neon, detail } = pick(from.colours, colours, 'colour pair');
	const { before, machine, titles, background } = from.style;
	const words: Record<string, string> = { top, bottom, neon, detail };
	return [before, scene, machine, titles, background]
		.join(' ')
		.replace(/\{(\w+)\}/g, (_, name: string) => {
			if (!Object.hasOwn(words, name))
				throw new Error(`covers.yaml: {${name}} isn't one of ${Object.keys(words)}`);
			return words[name];
		});
}

// What's wrong with a scene, or undefined if nothing.
export function sceneProblem({ top, bottom, scene }: Scene): string | undefined {
	if (!top.trim() || !bottom.trim()) return 'Both title lines need some text';
	// The prompt puts the titles in quotes, and fills in {words}.
	if (/["{}\n]/.test(top + bottom)) return `A title can't have ", { or } in it`;
	if (!scene.includes('{detail}')) return 'The scene needs one {detail} object';
	const unknown = scene.match(/\{(?!(?:detail|neon)\})[^}]*\}?/);
	if (unknown) return `${unknown[0]} isn't a colour: use {detail} or {neon}`;
}

// covers.yaml with one scene changed or added. Only that scene's lines are replaced: writing
// the whole file back from its data would wrap every other line again.
export function withScene(yaml: string, slug: string, { top, bottom, scene }: Scene): string {
	const block = [
		`  ${slug}:`,
		`    top: ${JSON.stringify(top.trim())}`,
		`    bottom: ${JSON.stringify(bottom.trim())}`,
		'    scene: >-',
		`      ${scene.replace(/\s+/g, ' ').trim()}`,
		''
	].join('\n');
	// The post's line, and the lines indented under it.
	const old = new RegExp(`^  ${slug}:\\n(?:    .*\\n)*`, 'm');
	// covers: is the file's last part, so a new scene goes at the end.
	const out = old.test(yaml) ? yaml.replace(old, () => block) : `${yaml.trimEnd()}\n${block}`;
	// Read back, to be sure that only this scene is different.
	const [before, after]: Config[] = [parse(yaml), parse(out)];
	const others = ({ covers, ...rest }: Config) =>
		JSON.stringify([rest, { ...covers, [slug]: undefined }]);
	if (others(before) !== others(after) || after.covers[slug]?.top !== top.trim())
		throw new Error(`covers.yaml wouldn't be right with that scene, so it wasn't saved`);
	return out;
}
