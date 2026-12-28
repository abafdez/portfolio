// The picker's server side: what it knows about the posts and drafts, the pictures, and
// the few things it can change. plugin.ts checks where each request comes from first.
// Drafts are made by running the same command as a terminal (pnpm covers draft), in its
// own process, so there's one way to make them and it can't slow down the dev server.
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, promptFor, type Config } from '../../../scripts/covers/config.ts';
import * as library from '../../../scripts/covers/library.ts';
import { sceneProblem, type Scene } from '../../../scripts/covers/scene.ts';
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
	if (!library.postSlugs().includes(slug)) throw new BadRequest(`There's no post "${slug}"`);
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

// A scene that doesn't fit the bases any more has no prompt.
function promptOf(scene: Scene, colours: string, config: Config): string | undefined {
	return sceneProblem(scene, config.bases) ? undefined : promptFor(scene, colours, config);
}

export function overview(): Overview {
	const config = loadConfig();
	const { colours } = config.settings;
	const queue = library.readQueue();
	const masks = createHash('sha1')
		.update(JSON.stringify([config.colours[colours], config.settings.theme]))
		.digest('hex')
		.slice(0, 8);

	const posts = library
		.postSlugs()
		.map((slug): Post => {
			const read = (locale: 'en' | 'es') =>
				readEntry(readFileSync(library.postFile(slug, locale), 'utf8'));
			const en = read('en');
			const spanish = existsSync(library.postFile(slug, 'es'));
			const waiting = Object.hasOwn(queue, slug);
			const record = library.readRecord(slug);
			const scene = library.sceneOf(slug, queue);
			const prompt = scene && promptOf(scene, colours, config);
			const drafts = library.seedsOf(slug, colours).map((seed): Draft => {
				const made = library.madeWith(slug, colours, seed);
				return {
					seed,
					version: `${versionOf(library.draftFile(slug, colours, seed))}-${masks}`,
					steps: made.steps,
					layout: made.layout !== undefined,
					outdated: made.prompt !== prompt
				};
			});
			const cover = library.coverFile(slug, 'cover.avif');
			return {
				slug,
				title: String(en.title),
				section: library.sectionOf(slug),
				scene,
				drafts,
				waiting,
				reason: waiting ? queue[slug].reason : undefined,
				record: record && {
					reviewed: record.reviewed,
					made: record.made,
					credits: record.credits,
					oldStyle:
						promptOf(library.tidyScene(record), record.made.colours, config) !== record.made.prompt
				},
				cover: existsSync(cover)
					? {
							version: versionOf(cover),
							masks: existsSync(library.coverFile(slug, 'cover-neon.webp'))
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
		made = last.then(() => library.coverFrom(config, file, colours, 'webp'));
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
		const names = {
			cover: 'cover.avif',
			neon: 'cover-neon.webp',
			detail: 'cover-detail.webp'
		} as const;
		if (!Object.hasOwn(names, rest[0])) return undefined;
		const file = library.coverFile(slug, names[rest[0] as keyof typeof names]);
		if (!existsSync(file)) return undefined;
		return {
			type: file.endsWith('avif') ? 'image/avif' : 'image/webp',
			data: readFileSync(file)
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
// The alt text, checked and ready to write, in every language the post has.
function altFiles(slug: string, { en, es }: Body) {
	const texts = [['en', en] as const, ['es', es] as const].filter(([locale]) =>
		existsSync(library.postFile(slug, locale))
	);
	return Promise.all(
		texts.map(async ([locale, text]) => {
			const alt = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
			if (!alt) throw new BadRequest('The alt text is needed in every language the post has');
			const file = library.postFile(slug, locale);
			return { file, text: await library.withAlt(file, alt) };
		})
	);
}

// These read a file, change it and write it back: one at a time, or two quick clicks
// could lose a change.
let changing: Promise<unknown> = Promise.resolve();
function inTurn<T>(change: (body: Body) => Promise<T>) {
	return (body: Body): Promise<T> => {
		const turn = changing.then(() => change(body));
		changing = turn.catch(() => {});
		return turn;
	};
}

export const actions: Record<string, (body: Body) => void | Alt | Promise<void | Alt>> = {
	// Deletes the draft's image.
	reject({ slug: name, seed: value }) {
		const config = loadConfig();
		const slug = postSlug(name);
		library.rejectDraft(slug, config.settings.colours, seedOf(config, slug, value));
	},

	// On or off the list of covers to make. On: with the scene its cover was made from.
	waiting: inTurn(async ({ slug: name, waiting, reason }) => {
		const slug = postSlug(name);
		const { [slug]: now, ...others } = library.readQueue();
		if (waiting !== true) {
			// Its scene is only on the list until it has a cover.yaml.
			if (!library.readRecord(slug)) throw new BadRequest('It still needs a cover');
			return library.writeQueue(others);
		}
		const scene = now ?? library.sceneOf(slug);
		if (!scene) throw new BadRequest('Save a scene first: that puts it on the list');
		const why = String(reason ?? '')
			.replace(/\s+/g, ' ')
			.trim();
		return library.writeQueue({
			...others,
			[slug]: { ...library.tidyScene(scene), ...(why && { reason: why }) }
		});
	}),

	// Saved on the list: a new scene is for a new cover.
	scene: inTurn(async ({ slug: name, ...fields }) => {
		const slug = postSlug(name);
		const text = (field: string) => String(fields[field] ?? '');
		const scene = library.tidyScene({
			top: text('top'),
			bottom: text('bottom'),
			scene: text('scene'),
			base: text('base'),
			object: text('object'),
			changes: text('changes')
		});
		const problem = sceneProblem(
			{ ...scene, top: text('top'), bottom: text('bottom') },
			loadConfig().bases
		);
		if (problem) throw new BadRequest(problem);
		const queue = library.readQueue();
		const reason = queue[slug]?.reason;
		await library.writeQueue({ ...queue, [slug]: { ...scene, ...(reason && { reason }) } });
	}),

	// The review marks of the cover it has now.
	review: inTurn(async ({ slug: name, picture }) => {
		const slug = postSlug(name);
		if (!library.readRecord(slug)) throw new BadRequest('Its cover has no cover.yaml');
		await library.review(slug, { picture: picture === true });
	}),

	// The alt text of the cover it has now, reviewed, or with reviewed: false, not any more.
	reviewAlt: inTurn(async ({ slug: name, reviewed, ...texts }) => {
		const slug = postSlug(name);
		if (!library.readRecord(slug)) throw new BadRequest('Its cover has no cover.yaml');
		if (reviewed !== false) {
			for (const { file, text } of await altFiles(slug, texts)) writeFileSync(file, text);
		}
		await library.review(slug, { alt: reviewed !== false });
	}),

	// A suggestion for the alt text of a draft, or of the cover it has now. Nothing is
	// saved: the page shows it, to be checked.
	alt({ slug: name, seed: value }) {
		const slug = postSlug(name);
		const draft = value === undefined ? [] : [String(seedOf(loadConfig(), slug, value))];
		if (overview().busy) throw new BadRequest('SwarmUI is busy: try again when it finishes');
		const args = ['scripts/covers/covers.ts', 'alt', slug, ...draft, '--json'];
		return new Promise<Alt>((resolve, reject) => {
			execFile(process.execPath, args, { cwd: root }, (error, out, problem) =>
				error ? reject(new Error(problem.trim() || error.message)) : resolve(JSON.parse(out))
			);
		});
	},

	// The cover and its alt text, together: the site fails with one and not the other.
	// Everything is made and checked before the first file is written.
	use: inTurn(async ({ slug: name, seed: value, ...texts }) => {
		const config = loadConfig();
		const slug = postSlug(name);
		const seed = seedOf(config, slug, value);
		const files = await altFiles(slug, texts);
		const ready = await library.prepare(config, slug, config.settings.colours, seed);
		for (const { file, text } of files) writeFileSync(file, text);
		await library.finish(slug, ready);
	}),

	draft(body) {
		const { posts, seeds, from, steps, layout, keep, free } = body as Partial<DraftOptions>;
		if (!Array.isArray(posts) || !posts.length) throw new BadRequest('Choose at least one post');
		for (const slug of posts) {
			if (!library.sceneOf(postSlug(slug))) throw new BadRequest(`${slug} needs a scene first`);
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
			...(layout === false ? ['--no-layout'] : []),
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
