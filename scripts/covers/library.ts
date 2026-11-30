// The drafts on disk and what was decided about them, for the commands (covers.ts) and
// the picker page (src/lib/covergen/). Everything is in .covers/, which git ignores:
//
//   <post>/<colours>/<seed>.png    a draft
//   <post>/<colours>/<seed>.json   the prompt and steps it was made with
//   state.json                     the drafts in use and the rejected ones
//   retry.txt                      posts to draft again (pnpm covers draft --file)
//   running.lock                   the process making drafts, while there is one
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';
import prettierConfig from '../../prettier.config.js';
import { readEntry, writeEntry } from '../../src/lib/content-files.ts';
import { configFile, withScene, type Config } from './config.ts';
import { makeCover } from './masks.ts';
import { pick, type Scene } from './scene.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
export const drafts = path('../../.covers/');
export const posts = path('../../content/blog/posts/');
export const retryFile = `${drafts}retry.txt`;

export const folderOf = (slug: string, colours: string) => `${drafts}${slug}/${colours}`;
export const draftFile = (slug: string, colours: string, seed: number) =>
	`${folderOf(slug, colours)}/${seed}.png`;

// A post's drafts, by seed, lowest first.
export function seedsOf(slug: string, colours: string): number[] {
	const folder = folderOf(slug, colours);
	if (!existsSync(folder)) return [];
	return readdirSync(folder)
		.filter((file) => /^\d+\.png$/.test(file))
		.map((file) => parseInt(file))
		.sort((a, b) => a - b);
}

// What a draft was made with. Drafts from before 2026-11-30's picker don't have it.
export type Made = { prompt: string; steps: number };
const madeFile = (slug: string, colours: string, seed: number) =>
	draftFile(slug, colours, seed).replace(/png$/, 'json');

export function madeWith(slug: string, colours: string, seed: number): Made | undefined {
	const file = madeFile(slug, colours, seed);
	return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
}

export function saveDraft(slug: string, colours: string, seed: number, png: Buffer, made: Made) {
	mkdirSync(folderOf(slug, colours), { recursive: true });
	writeFileSync(madeFile(slug, colours, seed), JSON.stringify(made, null, '\t'));
	// The image last: a draft counts as made once its .png is there.
	writeFileSync(draftFile(slug, colours, seed), png);
}

export type State = { used: Record<string, number>; rejected: Record<string, number[]> };
const stateFile = `${drafts}state.json`;

export function readState(): State {
	const saved = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {};
	return { used: {}, rejected: {}, ...saved };
}

export function changeState(change: (state: State) => void) {
	const state = readState();
	change(state);
	mkdirSync(drafts, { recursive: true });
	writeFileSync(stateFile, JSON.stringify(state, null, '\t'));
}

// The posts named in a list, one per line. Only a line's first word counts, so a list
// with seeds works too. # starts a comment.
export const firstWord = (line: string) => line.replace(/#.*/, '').trim().split(/\s+/)[0];
export const namesIn = (list: string) => list.split('\n').map(firstWord).filter(Boolean);

// Adds a post to a list, or takes it out, also when the list has only part of its name.
// Other lines, comments too, stay as they are.
export function withPost(list: string, slug: string, add: boolean): string {
	const names = (line: string) => firstWord(line) !== '' && slug.includes(firstWord(line));
	const lines = list.split('\n').filter((line) => line.trim() && (add || !names(line)));
	if (add && !lines.some(names)) lines.push(slug);
	return lines.length ? `${lines.join('\n')}\n` : '';
}

// The cover and masks a draft becomes. No AI here: the same draft always gives the same
// files, and the only change to the picture is the colour of the light.
export function coverFrom(
	config: Config,
	slug: string,
	colours: string,
	seed: number,
	format?: 'avif' | 'webp'
) {
	const file = draftFile(slug, colours, seed);
	if (!existsSync(file)) throw new Error(`There's no draft ${file}`);
	return makeCover(
		file,
		pick(config.colours, colours, 'colour pair'),
		config.settings.theme,
		format
	);
}

// Writes them next to the post, and remembers which draft it was.
export function writeCover(
	slug: string,
	seed: number,
	made: Awaited<ReturnType<typeof coverFrom>>
) {
	const target = `${posts}${slug}/`;
	if (!existsSync(target)) throw new Error(`There's no post folder ${target}`);
	const files = {
		'cover.avif': made.cover,
		'cover-neon.webp': made.neon,
		'cover-detail.webp': made.detail
	};
	for (const [name, data] of Object.entries(files)) writeFileSync(target + name, data);
	changeState((state) => void (state.used[slug] = seed));
	return Object.entries(files).map(([name, data]) => ({ file: target + name, size: data.length }));
}

// Prettier with the repo's options, like scripts/content-format.ts.
const { plugins: _plugins, overrides: _overrides, ...options } = prettierConfig;

export async function saveScene(slug: string, scene: Scene) {
	const yaml = withScene(readFileSync(configFile, 'utf8'), slug, scene);
	writeFileSync(configFile, await format(yaml, { ...options, parser: 'yaml' }));
}

// A post's markdown file, in English or Spanish.
export const postFile = (slug: string, locale: 'en' | 'es') =>
	`${posts}${slug}/${slug}${locale === 'es' ? '.es' : ''}.md`;

// A post's file with a new alt text for its cover, as text to write: the same as
// pnpm content:format would make it, so nothing else in the file changes.
export async function withAlt(file: string, cover: string): Promise<string> {
	const entry = { ...readEntry(readFileSync(file, 'utf8')), cover };
	return format(writeEntry(entry), { ...options, parser: 'markdown' });
}

// Only one process may use SwarmUI at a time: two would fill the memory. The lock holds
// the process's id, so one left behind by a crash doesn't count.
const lockFile = `${drafts}running.lock`;

export function runningProcess(): number | undefined {
	if (!existsSync(lockFile)) return undefined;
	const pid = Number(readFileSync(lockFile, 'utf8'));
	try {
		// Signal 0 sends nothing: it only checks that the process exists.
		process.kill(pid, 0);
		return pid;
	} catch {
		return undefined;
	}
}

export function lock() {
	const pid = runningProcess();
	if (pid) throw new Error(`Drafts are already being made (process ${pid}): wait or stop it first`);
	mkdirSync(drafts, { recursive: true });
	rmSync(lockFile, { force: true });
	// wx fails if another process wrote it in the meantime.
	writeFileSync(lockFile, String(process.pid), { flag: 'wx' });
	process.on('exit', () => rmSync(lockFile, { force: true }));
}
