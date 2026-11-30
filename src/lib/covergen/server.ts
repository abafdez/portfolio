// The picker's server side: what it knows about the posts and drafts, the pictures, and
// the few things it can change. plugin.ts checks where each request comes from first.
// Drafts are made by running the same command as a terminal (pnpm covers draft), in its
// own process, so there's one way to make them and it can't slow down the dev server.
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, promptFor, type Config } from '../../../scripts/covers/config.ts';
import * as library from '../../../scripts/covers/library.ts';
import { sceneProblem } from '../../../scripts/covers/scene.ts';
import { readEntry } from '../content-files.ts';
import type { Alt, Draft, DraftOptions, Job, Overview, Post } from './types.ts';

// A mistake in a request: its message is shown on the page.
export class BadRequest extends Error {}

const root = fileURLToPath(new URL('../../../', import.meta.url));

// Vite restarts, and loads this file again, when its config's files change. The job is
// kept on globalThis, or a restart would lose the one that's running.
type Running = { job: Job; child?: ChildProcess };
const kept = globalThis as typeof globalThis & { __covergen?: Running };

const versionOf = (file: string) => String(Math.round(statSync(file).mtimeMs));

function postSlug(value: unknown): string {
	const slug = String(value);
	const known = readdirSync(library.posts, { withFileTypes: true });
	if (!known.some((entry) => entry.isDirectory() && entry.name === slug))
		throw new BadRequest(`There's no post "${slug}"`);
	return slug;
}

function seedOf(config: Config, slug: string, value: unknown): number {
	const seed = Number(value);
	if (!library.seedsOf(slug, config.settings.colours).includes(seed))
		throw new BadRequest(`${slug} has no draft ${value}`);
	return seed;
}

function whole(value: unknown, name: string, min: number, max: number): number {
	if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max)
		throw new BadRequest(`${name}: a whole number from ${min} to ${max}`);
	return value;
}

const retryList = () =>
	existsSync(library.retryFile) ? readFileSync(library.retryFile, 'utf8') : '';

export function overview(): Overview {
	const config = loadConfig();
	const { colours } = config.settings;
	const state = library.readState();
	const retry = library.namesIn(retryList());
	const masks = createHash('sha1')
		.update(JSON.stringify([config.colours[colours], config.settings.theme]))
		.digest('hex')
		.slice(0, 8);

	const posts = readdirSync(library.posts, { withFileTypes: true })
		.filter(({ name }) => existsSync(library.postFile(name, 'en')))
		.map(({ name: slug }): Post => {
			const read = (locale: 'en' | 'es') =>
				readEntry(readFileSync(library.postFile(slug, locale), 'utf8'));
			const en = read('en');
			const spanish = existsSync(library.postFile(slug, 'es'));
			const scene = Object.hasOwn(config.covers, slug) ? config.covers[slug] : undefined;
			const prompt = scene && promptFor(slug, colours, config);
			const drafts = library.seedsOf(slug, colours).map((seed): Draft => {
				const made = library.madeWith(slug, colours, seed);
				return {
					seed,
					rejected: state.rejected[slug]?.includes(seed) ?? false,
					version: `${versionOf(library.draftFile(slug, colours, seed))}-${masks}`,
					steps: made?.steps,
					outdated: made && made.prompt !== prompt
				};
			});
			const cover = `${library.posts}${slug}/cover.avif`;
			return {
				slug,
				title: String(en.title),
				scene,
				drafts,
				retry: retry.some((name) => slug.includes(name)),
				used: state.used[slug],
				cover: existsSync(cover)
					? {
							version: versionOf(cover),
							masks: existsSync(cover.replace('cover.avif', 'cover-neon.webp'))
						}
					: undefined,
				alt: {
					en: String(en.cover ?? ''),
					es: spanish ? String(read('es').cover ?? '') : undefined
				}
			};
		})
		.sort((a, b) => b.slug.localeCompare(a.slug));
	const running = library.runningProcess() !== undefined || (kept.__covergen?.job.running ?? false);
	return {
		posts,
		bases: config.bases,
		steps: config.settings.steps,
		job: kept.__covergen?.job,
		busy: running
	};
}

// A draft's cover and masks, as `use` would make them, kept in memory: each takes about a
// second. One at a time, or a post with many drafts would keep every core busy.
type Made = Awaited<ReturnType<typeof library.coverFrom>>;
const previews = new Map<string, Promise<Made>>();
let last: Promise<unknown> = Promise.resolve();

function preview(config: Config, slug: string, seed: number): Promise<Made> {
	const { colours, theme } = config.settings;
	const file = library.draftFile(slug, colours, seed);
	const key = JSON.stringify([file, versionOf(file), config.colours[colours], theme]);
	let made = previews.get(key);
	if (!made) {
		made = last.then(() => library.coverFrom(config, slug, colours, seed, 'webp'));
		last = made.catch(() => previews.delete(key));
		previews.set(key, made);
		// Maps keep their order, so the first key is the oldest.
		if (previews.size > 80) previews.delete([...previews.keys()][0]);
	}
	return made;
}

// /image/<post>/<seed>/<cover|neon|detail|draft>, and /current/<post>/<cover|neon|detail>.
export async function picture(path: string): Promise<{ type: string; data: Buffer } | undefined> {
	const config = loadConfig();
	const [kind, name, ...rest] = path.split('/').filter(Boolean);
	if (kind === 'current') {
		const slug = postSlug(name);
		const file = { cover: 'cover.avif', neon: 'cover-neon.webp', detail: 'cover-detail.webp' }[
			rest[0]
		];
		if (!file || !existsSync(`${library.posts}${slug}/${file}`)) return undefined;
		return {
			type: file.endsWith('avif') ? 'image/avif' : 'image/webp',
			data: readFileSync(`${library.posts}${slug}/${file}`)
		};
	}
	if (kind !== 'image') return undefined;
	const slug = postSlug(name);
	const seed = seedOf(config, slug, rest[0]);
	if (rest[1] === 'draft') {
		const file = library.draftFile(slug, config.settings.colours, seed);
		return { type: 'image/png', data: readFileSync(file) };
	}
	if (rest[1] !== 'cover' && rest[1] !== 'neon' && rest[1] !== 'detail') return undefined;
	return { type: 'image/webp', data: (await preview(config, slug, seed))[rest[1]] };
}

function start(args: string[]) {
	if (overview().busy) throw new BadRequest('Drafts are already being made');
	const job: Job = {
		command: `pnpm covers ${args.join(' ')}`,
		log: [],
		running: true,
		failed: false
	};
	// No shell: each argument reaches the command as it is.
	const child = spawn(process.execPath, ['scripts/covers/covers.ts', ...args], {
		cwd: root,
		stdio: ['ignore', 'pipe', 'pipe']
	});
	kept.__covergen = { job, child };
	const add = (text: Buffer) => {
		job.log.push(
			...text
				.toString()
				.split('\n')
				.filter((line) => line.trim())
		);
		job.log.splice(0, job.log.length - 300);
	};
	child.stdout.on('data', add);
	child.stderr.on('data', add);
	child.on('error', (error) => job.log.push(error.message));
	child.on('close', (code) => {
		job.running = false;
		// 130: stopped on purpose.
		job.failed = code !== 0 && code !== 130;
	});
}

type Body = Record<string, unknown>;

// What an action returns is its answer. Most return nothing, and the answer is the overview.
export const actions: Record<string, (body: Body) => void | Alt | Promise<void | Alt>> = {
	reject({ slug: name, seed: value, rejected }) {
		const config = loadConfig();
		const slug = postSlug(name);
		const seed = seedOf(config, slug, value);
		library.changeState((state) => {
			const others = (state.rejected[slug] ?? []).filter((other) => other !== seed);
			state.rejected[slug] = rejected === true ? [...others, seed] : others;
		});
	},

	retry({ slug: name, retry }) {
		const slug = postSlug(name);
		writeFileSync(library.retryFile, library.withPost(retryList(), slug, retry === true));
	},

	async scene({ slug: name, ...fields }) {
		const slug = postSlug(name);
		const text = (field: string) => String(fields[field] ?? '');
		const next = {
			top: text('top'),
			bottom: text('bottom'),
			scene: text('scene'),
			base: text('base'),
			object: text('object'),
			changes: text('changes')
		};
		const problem = sceneProblem(next, loadConfig().bases);
		if (problem) throw new BadRequest(problem);
		await library.saveScene(slug, next);
	},

	// A suggestion for the alt text. Nothing is saved: the page shows it, to be checked.
	alt({ slug: name, seed: value }) {
		const config = loadConfig();
		const slug = postSlug(name);
		const seed = seedOf(config, slug, value);
		if (!Object.hasOwn(config.covers, slug)) throw new BadRequest(`${slug} needs a scene first`);
		if (overview().busy) throw new BadRequest('SwarmUI is busy: try again when it finishes');
		const args = ['scripts/covers/covers.ts', 'alt', slug, String(seed), '--json'];
		return new Promise<Alt>((resolve, reject) => {
			execFile(process.execPath, args, { cwd: root }, (error, out, problem) =>
				error ? reject(new Error(problem.trim() || error.message)) : resolve(JSON.parse(out))
			);
		});
	},

	// The cover and its alt text, together: the site fails with one and not the other.
	async use({ slug: name, seed: value, en, es }) {
		const config = loadConfig();
		const slug = postSlug(name);
		const seed = seedOf(config, slug, value);
		const texts = [['en', en] as const, ['es', es] as const].filter(([locale]) =>
			existsSync(library.postFile(slug, locale))
		);
		// Everything is made and checked before the first file is written.
		const files = await Promise.all(
			texts.map(async ([locale, text]) => {
				const alt = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
				if (!alt) throw new BadRequest('The alt text is needed in every language the post has');
				const file = library.postFile(slug, locale);
				return { file, text: await library.withAlt(file, alt) };
			})
		);
		const made = await library.coverFrom(config, slug, config.settings.colours, seed);
		library.writeCover(slug, seed, made);
		for (const { file, text } of files) writeFileSync(file, text);
		writeFileSync(library.retryFile, library.withPost(retryList(), slug, false));
	},

	draft(body) {
		const { posts, seeds, from, steps, keep, free } = body as Partial<DraftOptions>;
		const config = loadConfig();
		if (!Array.isArray(posts) || !posts.length) throw new BadRequest('Choose at least one post');
		for (const slug of posts) {
			if (!Object.hasOwn(config.covers, postSlug(slug)))
				throw new BadRequest(`${slug} needs a scene first`);
		}
		start([
			'draft',
			...posts,
			'--seeds',
			String(whole(seeds, 'Drafts for each post', 1, 20)),
			'--from',
			from === 'next' ? 'next' : String(whole(from, 'First seed', 1, 999_999)),
			'--steps',
			String(whole(steps, 'Steps', 1, 50)),
			...(keep === true ? ['--keep'] : []),
			...(free === true ? ['--free'] : [])
		]);
	},

	// The command cancels the image, updates the sheets and ends by itself.
	stop() {
		const running = kept.__covergen;
		if (!running?.job.running) throw new BadRequest('Nothing was started from this page');
		running.child?.kill('SIGTERM');
	},

	free() {
		start(['free']);
	}
};
