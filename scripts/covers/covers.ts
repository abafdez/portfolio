// Makes the posts' covers with Krea 2 in SwarmUI. README.md has the whole process, and
// the page at /covergen (pnpm dev) runs these same commands.
//
//   pnpm covers list                 the posts waiting for a cover (content/covers.yaml)
//   pnpm covers draft <post> [<post>…] [options]
//   pnpm covers draft --waiting [options]   every post on that list
//       --seeds 4        how many drafts for each post
//       --from 1001      the first seed, or "next" for each post's next free one
//       --steps 8        how many steps (covers.yaml's, unless you say)
//       --no-layout      don't start from the layout that keeps the sides empty (layout.ts)
//       --keep           Krea is already loaded, so don't unload it first
//       --free           unload it at the end, to give Windows its memory back
//   pnpm covers free
//   pnpm covers use <post> <seed>    makes a draft the cover, and deletes the others
//   pnpm covers remake [<post>…]     the cover and masks again, from the original (all of them,
//                                    unless you say)
//   pnpm covers alt <post> [<seed>]   suggests its alt text (for its cover, or a draft)
//
// draft, use and alt also take --colours (covers.yaml's pair, unless you say). A post is its
// folder name, or any part of it that matches only one post.
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { altFrom, altPrompt } from './alt.ts';
import { config, promptFor } from './config.ts';
import * as library from './library.ts';
import { layoutImage } from './layout.ts';
import { sceneProblem, type Scene } from './scene.ts';
import { OutOfMemory, Swarm } from './swarm.ts';

function slugOf(text = ''): string {
	const slugs = library.postSlugs();
	const found = slugs.includes(text) ? [text] : slugs.filter((slug) => text && slug.includes(text));
	if (found.length !== 1) {
		throw new Error(
			`"${text}" matches ${found.length} posts:\n  ${(found.length ? found : slugs).join('\n  ')}`
		);
	}
	return found[0];
}

// Every draft in a folder, each with its card (the middle square, at its real 192 px) in
// colour and in grey: a title that only stands out in colour isn't clear enough.
async function sheet(slug: string) {
	const folder = library.folderOf(slug, values.colours);
	const files = library.seedsOf(slug, values.colours).map((seed) => `${seed}.png`);
	if (!files.length) return;
	const [w, h, card, gap, columns] = [800, 450, 192, 8, 2];
	const row = h + card + 2 * gap;
	const parts = [];
	for (const [i, file] of files.entries()) {
		const x = (i % columns) * (w + gap);
		const y = Math.floor(i / columns) * row;
		const label = `<svg width="180" height="40"><text x="8" y="28" fill="#fff" font-size="24" font-family="sans-serif">seed ${parseInt(file)}</text></svg>`;
		const square = await sharp(`${folder}/${file}`).resize(card, card).png().toBuffer();
		parts.push(
			{ input: await sharp(`${folder}/${file}`).resize(w, h).png().toBuffer(), left: x, top: y },
			{ input: Buffer.from(label), left: x, top: y + h + gap },
			{ input: square, left: x + 200, top: y + h + gap },
			{ input: await sharp(square).grayscale().png().toBuffer(), left: x + 400, top: y + h + gap }
		);
	}
	const size = {
		width: Math.min(files.length, columns) * (w + gap) - gap,
		height: Math.ceil(files.length / columns) * row
	};
	const out = `${folder}/sheet.jpg`;
	await sharp({ create: { ...size, channels: 3, background: '#444' } })
		.composite(parts)
		.jpeg({ quality: 88 })
		.toFile(out);
	console.log(`Compare them: ${out}`);
}

const { positionals, values } = parseArgs({
	allowPositionals: true,
	options: {
		seeds: { type: 'string', default: '4' },
		from: { type: 'string', default: '1001' },
		steps: { type: 'string', default: String(config.settings.steps) },
		colours: { type: 'string', default: config.settings.colours },
		waiting: { type: 'boolean', default: false },
		'no-layout': { type: 'boolean', default: false },
		keep: { type: 'boolean', default: false },
		free: { type: 'boolean', default: false },
		// For the picker: alt answers with JSON.
		json: { type: 'boolean', default: false }
	}
});
const [command, ...names] = positionals;

// Set by Ctrl+C, or by the picker's Stop button (SIGTERM).
let stopping = false;

// The posts to draft: the ones named, or the ones waiting. Every name is checked before
// the first image, and a repeated one counts once.
function postsToDraft(): string[] {
	if (values.waiting && names.length) throw new Error('Name the posts or use --waiting, not both');
	const list = values.waiting ? Object.keys(library.readQueue()) : names;
	if (!list.length) throw new Error(values.waiting ? 'No posts are waiting' : 'Name a post');
	return [...new Set(list.map(slugOf))];
}

function sceneFor(slug: string): Scene {
	const scene = library.sceneOf(slug);
	if (!scene) throw new Error(`${slug} has no scene: add one to content/covers.yaml`);
	const problem = sceneProblem(scene, config.bases);
	if (problem) throw new Error(`${slug}: ${problem}`);
	return scene;
}

function wholeNumber(name: 'seeds' | 'from' | 'steps', min: number, max: number) {
	const value = Number(values[name]);
	if (!Number.isInteger(value) || value < min || value > max)
		throw new Error(`--${name} is a whole number from ${min} to ${max}`);
	return value;
}

// Another program may have needed memory for a moment, so one cancelled image is tried
// again, with the model unloaded and the memory checked first. Only once in each job: if
// it happens again, Krea doesn't fit, and loading it again for every image takes forever.
let retried = false;
async function imageWithRetry(swarm: Swarm, ...what: Parameters<Swarm['image']>): Promise<Buffer> {
	try {
		return await swarm.image(...what);
	} catch (error) {
		if (stopping || !(error instanceof OutOfMemory)) throw error;
		if (retried) {
			throw new Error(
				`${error.message}, for the second time. Krea doesn't fit: close some apps or make the pagefile bigger, then run this again. The finished drafts are saved`
			);
		}
		retried = true;
		console.log(`  ${error.message}. Trying again, once…`);
		await swarm.makeRoom();
		return imageWithRetry(swarm, ...what);
	}
}

async function draft() {
	const { colours } = values;
	const posts = postsToDraft();
	const count = wholeNumber('seeds', 1, 50);
	const steps = wholeNumber('steps', 1, 50);
	const layout = values['no-layout'] ? undefined : config.settings.layout;
	const from = values.from === 'next' ? undefined : wholeNumber('from', 1, 999_999);
	// Also checks every prompt before the first image.
	const jobs = posts.map((slug) => {
		const scene = sceneFor(slug);
		return {
			slug,
			scene,
			prompt: promptFor(scene, colours),
			first: from ?? library.nextSeed(slug, colours)
		};
	});

	// One draft for every post, then the next one: if it stops early, more posts have a
	// draft. Drafts that exist are skipped, so running it again carries on.
	const missing = Array.from({ length: count }, (_, i) =>
		jobs.map(({ first, ...job }) => ({ ...job, seed: first + i }))
	)
		.flat()
		.filter(({ slug, seed }) => !existsSync(library.draftFile(slug, colours, seed)));
	const total = posts.length * count;
	console.log(`${missing.length} drafts to make, ${total - missing.length} already there`);

	if (missing.length) {
		library.lock();
		const swarm = new Swarm();
		// Once each: a second Ctrl+C ends it at once, as usual.
		for (const signal of ['SIGINT', 'SIGTERM'] as const) {
			process.once(signal, () => {
				stopping = true;
				console.log('Stopping…');
				// Before the first image there's nothing to cancel, and this fails.
				swarm.interrupt().catch(() => {});
			});
		}
		try {
			await swarm.connect();
			if (!values.keep && !stopping) await swarm.makeRoom();
			for (const [i, { slug, scene, prompt, seed }] of missing.entries()) {
				if (stopping) break;
				const began = performance.now();
				console.log(`${i + 1}/${missing.length} ${slug}, seed ${seed}…`);
				const start = layout && {
					image: await layoutImage(scene, layout, config.settings),
					creativity: layout.creativity
				};
				const image = await imageWithRetry(swarm, prompt, seed, steps, start);
				library.saveDraft(slug, colours, seed, image, {
					scene,
					prompt,
					steps,
					layout
				});
				console.log(`  ${Math.round((performance.now() - began) / 1000)} s`);
			}
		} catch (error) {
			// Stopping makes the image fail: that's not a problem to report.
			if (!stopping) throw error;
		} finally {
			// Also when it stops early: the sheets show the drafts there are.
			for (const slug of posts) await sheet(slug);
			if (values.free) {
				await swarm.free();
				console.log('Memory freed');
			}
		}
		if (stopping) {
			console.log('Stopped. The finished drafts are saved.');
			process.exitCode = 130;
		}
	} else {
		for (const slug of posts) await sheet(slug);
	}
}

// Unloads the models in SwarmUI, to give Windows its memory back.
async function free() {
	library.lock();
	const swarm = new Swarm();
	await swarm.connect();
	await swarm.free();
	console.log('Memory freed');
}

const show = (files: { file: string; size: number }[]) => {
	for (const { file, size } of files) console.log(`${file}  ${Math.round(size / 1024)} KB`);
};

// Makes a draft its post's cover (library.ts).
async function use() {
	const slug = slugOf(names[0]);
	const ready = await library.prepare(config, slug, values.colours, Number(names[1]));
	show(await library.finish(slug, ready));
	const { neon, detail } = ready.made.share;
	console.log(
		`The neon covers ${(neon * 100).toFixed(1)} % of the image, the detail ${(detail * 100).toFixed(1)} %`
	);
	console.log('Now add its alt text (cover: in the post, in both languages).');
	console.log(`For a suggestion: pnpm covers alt ${slug}`);
}

async function remake() {
	const slugs = names.length
		? names.map(slugOf)
		: library.postSlugs().filter((slug) => library.readRecord(slug));
	for (const slug of slugs) show(await library.remake(config, slug));
}

// Krea's text encoder stays loaded, so the next one only takes a few seconds.
async function alt() {
	const slug = slugOf(names[0]);
	const { colours } = values;
	const seed = names[1] === undefined ? undefined : Number(names[1]);
	const file =
		seed === undefined
			? library.coverFile(slug, 'cover-original.webp')
			: library.draftFile(slug, colours, seed);
	if (!existsSync(file)) throw new Error(`There's no ${file}`);
	// The scene this image was made from, which may not be the one that's waiting.
	const scene =
		seed === undefined ? library.readRecord(slug) : library.madeWith(slug, colours, seed).scene;
	if (!scene) throw new Error(`${slug} has no cover.yaml`);
	library.lock();
	const image = await sharp(file).resize(1024).jpeg({ quality: 90 }).toBuffer();
	const swarm = new Swarm();
	await swarm.connect();
	const text = altFrom(await swarm.describe(image, altPrompt(scene, config.bases)), scene);
	console.log(values.json ? JSON.stringify(text) : `${text.en}\n${text.es}`);
}

const commands: Record<string, () => void | Promise<void>> = {
	list() {
		for (const [slug, { reason }] of Object.entries(library.readQueue()))
			console.log(reason ? `${slug}  (${reason})` : slug);
	},
	draft,
	free,
	use,
	remake,
	alt
};

try {
	if (!command || !Object.hasOwn(commands, command))
		throw new Error(`Use one of: ${Object.keys(commands).join(', ')}`);
	await commands[command]();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
