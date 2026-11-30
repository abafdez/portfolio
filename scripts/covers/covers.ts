// Makes the posts' covers with Krea 2 in SwarmUI. README.md has the whole process.
//
//   pnpm covers list
//   pnpm covers draft <post> [--seeds 4] [--from 1001] [--colours magenta-lime] [--keep]
//   pnpm covers use <post> <seed> [--colours magenta-lime]
//
// A post is its folder name, or any part of it that matches only one in covers.yaml.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { config, pick, promptFor } from './config.ts';
import { makeCover } from './masks.ts';
import { Swarm } from './swarm.ts';

// Drafts stay out of git (.gitignore).
const drafts = new URL('../../.covers/', import.meta.url).pathname;
const folderOf = (slug: string, colours: string) => `${drafts}${slug}/${colours}`;

function slugOf(text = ''): string {
	const found = Object.keys(config.covers).filter((slug) => text && slug.includes(text));
	if (found.length !== 1) {
		throw new Error(
			`"${text}" matches ${found.length} covers. covers.yaml has:\n  ${Object.keys(config.covers).join('\n  ')}`
		);
	}
	return found[0];
}

// Every draft in a folder, each with its card (the middle square, at its real 192 px) in
// colour and in grey: a title that only stands out in colour isn't clear enough.
async function sheet(folder: string) {
	const files = readdirSync(folder)
		.filter((file) => /^\d+\.png$/.test(file))
		.sort((a, b) => parseInt(a) - parseInt(b));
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
		colours: { type: 'string', default: config.settings.colours },
		keep: { type: 'boolean', default: false }
	}
});
const [command, post, seed] = positionals;

async function draft() {
	const slug = slugOf(post);
	const prompt = promptFor(slug, values.colours);
	const folder = folderOf(slug, values.colours);
	const seeds = Array.from({ length: Number(values.seeds) }, (_, i) => Number(values.from) + i);
	if (!seeds.length || seeds.some((seed) => !Number.isInteger(seed)))
		throw new Error('--seeds and --from are whole numbers, like --seeds 4 --from 1001');
	const missing = seeds.filter((seed) => !existsSync(`${folder}/${seed}.png`));

	if (missing.length) {
		const swarm = new Swarm();
		await swarm.connect();
		// --keep: the model is already loaded from the last drafts, so don't unload it.
		if (!values.keep) await swarm.makeRoom();
		mkdirSync(folder, { recursive: true });
		writeFileSync(`${folder}/prompt.txt`, prompt);
		for (const seed of missing) {
			const start = performance.now();
			console.log(`${slug}, seed ${seed}…`);
			writeFileSync(`${folder}/${seed}.png`, await swarm.image(prompt, seed));
			console.log(`  ${Math.round((performance.now() - start) / 1000)} s`);
		}
	}
	await sheet(folder);
}

// Writes a draft's cover and masks next to its post. No AI here: the same draft always
// gives the same files, and the only change to the picture is the colour of the light.
async function use() {
	const slug = slugOf(post);
	const draftFile = `${folderOf(slug, values.colours)}/${Number(seed)}.png`;
	if (!existsSync(draftFile)) throw new Error(`There's no draft ${draftFile}`);
	const target = new URL(`../../content/blog/posts/${slug}/`, import.meta.url).pathname;
	if (!existsSync(target)) throw new Error(`There's no post folder ${target}`);

	const made = await makeCover(
		draftFile,
		pick(config.colours, values.colours, 'colour pair'),
		config.settings.theme
	);
	const files = {
		'cover.avif': made.cover,
		'cover-neon.webp': made.neon,
		'cover-detail.webp': made.detail
	};
	for (const [name, data] of Object.entries(files)) {
		writeFileSync(target + name, data);
		console.log(`${target}${name}  ${Math.round(data.length / 1024)} KB`);
	}
	const { neon, detail } = made.share;
	console.log(
		`The neon covers ${(neon * 100).toFixed(1)} % of the image, the detail ${(detail * 100).toFixed(1)} %`
	);
	console.log('Now write its alt text: cover: in the post, in both languages');
}

const commands: Record<string, () => void | Promise<void>> = {
	list: () => console.log(Object.keys(config.covers).join('\n')),
	draft,
	use
};

try {
	if (!command || !Object.hasOwn(commands, command))
		throw new Error(`Use one of: ${Object.keys(commands).join(', ')}`);
	await commands[command]();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
