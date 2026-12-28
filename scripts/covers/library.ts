// The covers' files, for the commands (covers.ts) and the picker page
// (src/lib/covergen/). Everything worth keeping is in content/, and git has it:
//
//   content/covers.yaml              the posts waiting for a cover, and their scenes
//   content/blog/posts/<post>/ and content/homelab/<post>/
//     cover.avif, cover-neon.webp, cover-detail.webp   what the site shows
//     cover-original.webp            the chosen draft, every pixel of it (never published)
//     cover.yaml                     how it was made, its credits and review marks
//
// Drafts are temporary, in node_modules/.cache/covergen/:
//
//   <post>/<colours>/<seed>.png      a draft, until it's rejected or its post has a cover
//   <post>/<colours>/<seed>.json     its scene and prompt. A rejected draft leaves it
//                                    behind, so "next" doesn't make the same image again
//   running.lock                     the process using SwarmUI, while there is one
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';
import sharp from 'sharp';
import { Document, isScalar, parse, visit } from 'yaml';
import prettierConfig from '../../prettier.config.js';
import { readEntry, writeEntry } from '../../src/lib/content-files.ts';
import type { Config } from './config.ts';
import type { Layout } from './layout.ts';
import { makeCover } from './masks.ts';
import { pick, type Scene } from './scene.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
export const drafts = path('../../node_modules/.cache/covergen/');
// Where the posts are. A post's name is only used once, in one of them.
export const sections = {
	blog: path('../../content/blog/posts/'),
	homelab: path('../../content/homelab/')
};
export type Section = keyof typeof sections;
const queueFile = path('../../content/covers.yaml');

// Prettier with the repo's options, like scripts/content-format.ts.
const { plugins: _plugins, overrides: _overrides, ...options } = prettierConfig;

// --- Posts ---

const isPost = (section: Section, slug: string) =>
	existsSync(`${sections[section]}${slug}/${slug}.md`);

export function sectionOf(slug: string): Section {
	const found = (Object.keys(sections) as Section[]).find((section) => isPost(section, slug));
	if (!found) throw new Error(`There's no post "${slug}"`);
	return found;
}

const postFolder = (slug: string) => `${sections[sectionOf(slug)]}${slug}/`;

// A post's markdown file, in English or Spanish.
export const postFile = (slug: string, locale: 'en' | 'es') =>
	`${postFolder(slug)}${slug}${locale === 'es' ? '.es' : ''}.md`;

export const postSlugs = () =>
	(Object.keys(sections) as Section[]).flatMap((section) =>
		readdirSync(sections[section]).filter((slug) => isPost(section, slug))
	);

export const coverFile = (
	slug: string,
	name: 'cover.avif' | 'cover-neon.webp' | 'cover-detail.webp' | 'cover-original.webp'
) => `${postFolder(slug)}${name}`;

// A post's file with a new alt text for its cover, as text to write: the same as
// pnpm content:format would make it, so nothing else in the file changes.
export async function withAlt(file: string, cover: string): Promise<string> {
	const entry = { ...readEntry(readFileSync(file, 'utf8')), cover };
	return format(writeEntry(entry), { ...options, parser: 'markdown' });
}

// --- cover.yaml and content/covers.yaml ---

// YAML with its long texts in blocks (>-), to read them and see their changes in git.
export async function toYaml(data: unknown, comment?: string): Promise<string> {
	const doc = new Document(data);
	if (comment) doc.commentBefore = comment;
	visit(doc, {
		Scalar(key, node) {
			if (key !== 'key' && typeof node.value === 'string' && node.value.length > 80)
				node.type = 'BLOCK_FOLDED';
		}
	});
	visit(doc, {
		Seq(_, seq) {
			if (seq.items.every(isScalar)) seq.flow = true;
		}
	});
	return format(doc.toString({ lineWidth: 96 }), { ...options, parser: 'yaml' });
}

export type Review = { picture: boolean; alt: boolean };

// A post's cover.yaml.
export type CoverRecord = Scene & {
	// Marked by hand. A new cover starts without them.
	reviewed: Review;
	made: {
		date: string;
		seed: number;
		steps: number;
		cfg: number;
		width: number;
		height: number;
		colours: string;
		// What its first picture was made with (layout.ts), if it started from one. With the
		// prompt, the seed and the titles, it's all Krea got.
		layout?: Layout;
		// What Krea got: the style and the bases may have changed since.
		prompt: string;
	};
	credits: {
		model: { name: string; by: string; url: string; licence: string; file: string; hash: string };
		app: string;
	};
};

const recordFile = (slug: string) => `${postFolder(slug)}cover.yaml`;

export function readRecord(slug: string): CoverRecord | undefined {
	return existsSync(recordFile(slug)) ? parse(readFileSync(recordFile(slug), 'utf8')) : undefined;
}

export async function review(slug: string, marks: Partial<Review>) {
	const record = readRecord(slug);
	if (!record) throw new Error(`${slug} has no cover.yaml`);
	const text = await toYaml({ ...record, reviewed: { ...record.reviewed, ...marks } });
	writeFileSync(recordFile(slug), text);
}

// The posts waiting for a cover, or for a better one.
export type Queue = Record<string, Scene & { reason?: string }>;

const queueComment = ` The posts waiting for a cover, or for a better one. The picker (/covergen) and
 pnpm covers read and write it, so comments you add won't last: use "reason".
 A post leaves the list when you choose its cover, and its scene goes to its cover.yaml.`;

export const readQueue = (): Queue =>
	existsSync(queueFile) ? (parse(readFileSync(queueFile, 'utf8')) ?? {}) : {};

export async function writeQueue(queue: Queue) {
	const sorted = Object.fromEntries(Object.entries(queue).sort(([a], [b]) => a.localeCompare(b)));
	writeFileSync(queueFile, await toYaml(sorted, queueComment));
}

// Only the fields a scene uses, and only the ones with text.
export function tidyScene({ top, bottom, scene, base, object, changes }: Scene): Scene {
	const fields = base ? { top, bottom, base, object, changes } : { top, bottom, scene };
	return Object.fromEntries(
		Object.entries(fields)
			.map(([name, text = '']) => [name, text.replace(/\s+/g, ' ').trim()])
			.filter(([, text]) => text)
	) as Scene;
}

// The scene new drafts use: the one that's waiting, or the one the cover was made with.
export function sceneOf(slug: string, queue = readQueue()): Scene | undefined {
	const scene = Object.hasOwn(queue, slug) ? queue[slug] : readRecord(slug);
	return scene && tidyScene(scene);
}

// --- Drafts ---

export const folderOf = (slug: string, colours: string) => `${drafts}${slug}/${colours}`;
export const draftFile = (slug: string, colours: string, seed: number) =>
	`${folderOf(slug, colours)}/${seed}.png`;
const madeFile = (slug: string, colours: string, seed: number) =>
	`${folderOf(slug, colours)}/${seed}.json`;

const seedsIn = (slug: string, colours: string, files: RegExp): number[] => {
	const folder = folderOf(slug, colours);
	if (!existsSync(folder)) return [];
	return readdirSync(folder)
		.filter((file) => files.test(file))
		.map((file) => parseInt(file))
		.sort((a, b) => a - b);
};

// A post's drafts, by seed, lowest first.
export const seedsOf = (slug: string, colours: string) => seedsIn(slug, colours, /^\d+\.png$/);

// The first seed higher than all its drafts', rejected ones too, and its cover's.
export const nextSeed = (slug: string, colours: string) =>
	Math.max(1000, readRecord(slug)?.made.seed ?? 0, ...seedsIn(slug, colours, /^\d+\.(png|json)$/)) +
	1;

// What a draft was made from.
// layout: the one it started from, if it did. Drafts from before 2026-12-01 didn't.
export type Made = { scene: Scene; prompt: string; steps: number; layout?: Layout };

export function madeWith(slug: string, colours: string, seed: number): Made {
	return JSON.parse(readFileSync(madeFile(slug, colours, seed), 'utf8'));
}

export function saveDraft(slug: string, colours: string, seed: number, png: Buffer, made: Made) {
	mkdirSync(folderOf(slug, colours), { recursive: true });
	writeFileSync(madeFile(slug, colours, seed), JSON.stringify(made, null, '\t'));
	// The image last: a draft counts as made once its .png is there.
	writeFileSync(draftFile(slug, colours, seed), png);
}

// Deletes a draft's image. Its .json stays (see nextSeed).
export const rejectDraft = (slug: string, colours: string, seed: number) =>
	rmSync(draftFile(slug, colours, seed), { force: true });

// --- Covers ---

// The cover and masks a draft or an original becomes. No AI here: the same image always
// gives the same files, and the only change to the picture is the colour of the light.
export const coverFrom = (
	config: Config,
	image: string,
	colours: string,
	format?: 'avif' | 'webp'
) => makeCover(image, pick(config.colours, colours, 'colour pair'), config.settings.theme, format);

type Files = Awaited<ReturnType<typeof coverFrom>>;

function writeFiles(slug: string, made: Files) {
	const files = {
		[coverFile(slug, 'cover.avif')]: made.cover,
		[coverFile(slug, 'cover-neon.webp')]: made.neon,
		[coverFile(slug, 'cover-detail.webp')]: made.detail
	};
	for (const [file, data] of Object.entries(files)) writeFileSync(file, data);
	return Object.entries(files).map(([file, data]) => ({ file, size: data.length }));
}

// How a draft was made, from what SwarmUI wrote in the PNG: the truth about this image,
// whatever the settings say now.
async function recordFor(config: Config, draft: string, colours: string, { scene, layout }: Made) {
	const { comments = [] } = await sharp(draft).metadata();
	const text = comments.find(({ keyword }) => keyword === 'parameters')?.text;
	if (!text) throw new Error(`${draft} doesn't say how it was made`);
	const { sui_image_params: made, sui_models: models, sui_extra_data: extra } = JSON.parse(text);
	const model = models.find(({ param }: { param: string }) => param === 'model');
	if (model?.name !== config.settings.model || models.length !== 1) {
		const names = models.map(({ name }: { name: string }) => name).join(', ');
		throw new Error(`covers.yaml has no credits for what made this draft: ${names}`);
	}
	// The PNG says if it started from a picture, but not which: that's only in our .json.
	if (made.initimagecreativity !== layout?.creativity)
		throw new Error(`${draft} doesn't match the layout saved with it`);
	return {
		...tidyScene(scene),
		reviewed: { picture: false, alt: false },
		made: {
			date: extra.date,
			seed: made.seed,
			steps: made.steps,
			cfg: made.cfgscale,
			width: made.width,
			height: made.height,
			colours,
			...(layout && { layout }),
			prompt: made.prompt
		},
		credits: {
			model: { ...config.settings.credits, file: model.name, hash: model.hash },
			app: `SwarmUI ${made.swarm_version}`
		}
	} satisfies CoverRecord;
}

// Everything a draft becomes, made but not written, so a problem leaves the files alone.
export async function prepare(config: Config, slug: string, colours: string, seed: number) {
	const draft = draftFile(slug, colours, seed);
	if (!existsSync(draft)) throw new Error(`There's no draft ${draft}`);
	const made = await coverFrom(config, draft, colours);
	const record = await recordFor(config, draft, colours, madeWith(slug, colours, seed));
	// Lossless: the same pixels, so the same masks, in a smaller file than the PNG.
	const original = await sharp(draft).webp({ lossless: true, effort: 6 }).toBuffer();
	return { made, record: await toYaml(record), original };
}

// Writes it all next to the post, takes the post off the list and deletes its drafts.
export async function finish(slug: string, ready: Awaited<ReturnType<typeof prepare>>) {
	writeFileSync(coverFile(slug, 'cover-original.webp'), ready.original);
	writeFileSync(recordFile(slug), ready.record);
	const files = writeFiles(slug, ready.made);
	const { [slug]: _done, ...others } = readQueue();
	await writeQueue(others);
	// Last: until here, it can be done again.
	rmSync(`${drafts}${slug}`, { recursive: true, force: true });
	return files;
}

// The cover and masks again, from the original: after changing the masks' ranges or the
// default theme's colours. The picture is the same, so its review marks stay.
export async function remake(config: Config, slug: string) {
	const record = readRecord(slug);
	const original = coverFile(slug, 'cover-original.webp');
	if (!record || !existsSync(original)) throw new Error(`${slug} has no original to use`);
	return writeFiles(slug, await coverFrom(config, original, record.made.colours));
}

// --- One job at a time ---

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
