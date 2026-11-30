// Makes the posts' covers with Krea 2 in SwarmUI. README.md has the whole process, and
// the page at /covergen (pnpm dev) runs these same commands.
//
//   pnpm covers list
//   pnpm covers draft <post> [<post>…] [options]
//   pnpm covers draft --file <list.txt> [options]
//       --seeds 4        how many drafts for each post
//       --from 1001      the first seed, or "next" for each post's next free one
//       --steps 8        how many steps (covers.yaml's, unless you say)
//       --keep           Krea is already loaded, so don't unload it first
//       --free           unload it at the end, to give Windows its memory back
//   pnpm covers free
//   pnpm covers use <post> <seed>
//   pnpm covers alt <post> [<seed>]   suggests its alt text (the draft in use, unless you say)
//
// draft, use and alt also take --colours (covers.yaml's pair, unless you say). A post is its
// folder name, or any part of it that matches only one in covers.yaml.
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { altFrom, altPrompt } from './alt.ts';
import { config, promptFor } from './config.ts';
import * as library from './library.ts';
import { OutOfMemory, Swarm } from './swarm.ts';

function slugOf(text = ''): string {
	const slugs = Object.keys(config.covers);
	const found = slugs.includes(text) ? [text] : slugs.filter((slug) => text && slug.includes(text));
	if (found.length !== 1) {
		throw new Error(
			`"${text}" matches ${found.length} covers. covers.yaml has:\n  ${slugs.join('\n  ')}`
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
		file: { type: 'string' },
		keep: { type: 'boolean', default: false },
		free: { type: 'boolean', default: false },
		// For the picker: alt answers with JSON.
		json: { type: 'boolean', default: false }
	}
});
const [command, ...names] = positionals;

// Set by Ctrl+C, or by the picker's Stop button (SIGTERM).
let stopping = false;

// The posts to draft: the ones named, or the ones in --file. Every name is checked before
// the first image, and a repeated one counts once.
function postsToDraft(): string[] {
	if (values.file !== undefined && names.length)
		throw new Error('Name the posts or use --file, not both');
	const list =
		values.file === undefined ? names : library.namesIn(readFileSync(values.file, 'utf8'));
	if (!list.length) throw new Error(values.file ? `${values.file} has no posts` : 'Name a post');
	return [...new Set(list.map(slugOf))];
}

function wholeNumber(name: 'seeds' | 'from' | 'steps', min: number, max: number) {
	const value = Number(values[name]);
	if (!Number.isInteger(value) || value < min || value > max)
		throw new Error(`--${name} is a whole number from ${min} to ${max}`);
	return value;
}

// An image cancelled because of memory is tried twice more, with the model unloaded and
// the memory checked first. The limit never changes.
async function imageWithRetries(swarm: Swarm, prompt: string, seed: number, steps: number) {
	for (let attempt = 1; ; attempt++) {
		try {
			return await swarm.image(prompt, seed, steps);
		} catch (error) {
			if (stopping || !(error instanceof OutOfMemory) || attempt === 3) throw error;
			console.log(`  ${error.message}. Trying again…`);
			await swarm.makeRoom();
		}
	}
}

async function draft() {
	const { colours } = values;
	const posts = postsToDraft();
	const count = wholeNumber('seeds', 1, 50);
	const steps = wholeNumber('steps', 1, 50);
	const from = values.from === 'next' ? undefined : wholeNumber('from', 1, 999_999);
	// Also checks every prompt before the first image.
	const jobs = posts.map((slug) => ({
		slug,
		prompt: promptFor(slug, colours),
		first: from ?? Math.max(1000, ...library.seedsOf(slug, colours)) + 1
	}));

	// One draft for every post, then the next one: if it stops early, more posts have a
	// draft. Drafts that exist are skipped, so running it again carries on.
	const missing = Array.from({ length: count }, (_, i) =>
		jobs.map(({ slug, prompt, first }) => ({ slug, prompt, seed: first + i }))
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
			for (const [i, { slug, prompt, seed }] of missing.entries()) {
				if (stopping) break;
				const start = performance.now();
				console.log(`${i + 1}/${missing.length} ${slug}, seed ${seed}…`);
				const image = await imageWithRetries(swarm, prompt, seed, steps);
				library.saveDraft(slug, colours, seed, image, { prompt, steps });
				console.log(`  ${Math.round((performance.now() - start) / 1000)} s`);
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

// Writes a draft's cover and masks next to its post (library.ts).
async function use() {
	const slug = slugOf(names[0]);
	const seed = Number(names[1]);
	const made = await library.coverFrom(config, slug, values.colours, seed);
	for (const { file, size } of library.writeCover(slug, seed, made))
		console.log(`${file}  ${Math.round(size / 1024)} KB`);
	const { neon, detail } = made.share;
	console.log(
		`The neon covers ${(neon * 100).toFixed(1)} % of the image, the detail ${(detail * 100).toFixed(1)} %`
	);
	console.log('Now add its alt text (cover: in the post, in both languages).');
	console.log(`For a suggestion: pnpm covers alt ${slug}`);
}

// Krea's text encoder stays loaded, so the next one only takes a few seconds.
async function alt() {
	const slug = slugOf(names[0]);
	const seed = names[1] === undefined ? library.readState().used[slug] : Number(names[1]);
	if (seed === undefined) throw new Error(`${slug} has no draft in use: add a seed`);
	const file = library.draftFile(slug, values.colours, seed);
	if (!existsSync(file)) throw new Error(`There's no draft ${file}`);
	library.lock();
	const image = await sharp(file).resize(1024).jpeg({ quality: 90 }).toBuffer();
	const swarm = new Swarm();
	await swarm.connect();
	const cover = config.covers[slug];
	const text = altFrom(await swarm.describe(image, altPrompt(cover, config.bases)), cover);
	console.log(values.json ? JSON.stringify(text) : `${text.en}\n${text.es}`);
}

const commands: Record<string, () => void | Promise<void>> = {
	list: () => console.log(Object.keys(config.covers).join('\n')),
	draft,
	free,
	use,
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
