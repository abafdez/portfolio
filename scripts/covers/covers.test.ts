import { describe, expect, test } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { parse } from 'yaml';
import { altFrom, altPrompt } from './alt.ts';
import { config, promptFor } from './config.ts';
import { barWidth, layoutImage } from './layout.ts';
import {
	coverFile,
	postSlugs,
	readQueue,
	readRecord,
	sectionOf,
	tidyScene,
	toYaml
} from './library.ts';
import { pick, sceneProblem, sceneText, type Scene } from './scene.ts';
import { belongs, chromaAndHue, makeCover, size, tint } from './masks.ts';

const colours = config.colours[config.settings.colours];
const { theme, width, height } = config.settings;

describe('covers.yaml', () => {
	test('a draft holds a whole cover, in sizes the model accepts', () => {
		expect([width % 16, height % 16]).toEqual([0, 0]);
		expect(width).toBe(size.width);
		expect(height).toBeGreaterThanOrEqual(size.height);
	});

	test.each(Object.keys(config.bases))('the base "%s" has one bright object', (base) => {
		const text = sceneText({ top: 'A', bottom: 'B', base }, config.bases);
		expect(text.match(/\{\w+\}/g)).toEqual(['{detail}']);
		expect(text).toContain('{detail} cube');
	});

	test('a base takes an object and changes', () => {
		const cover = { top: 'A', bottom: 'B', base: 'hub', object: 'key', changes: 'It is old.' };
		const text = sceneText(cover, config.bases);
		expect(text).toContain('{detail} key');
		expect(text.endsWith('It is old.')).toBe(true);
	});

	test('a name that is not there says which ones are', () => {
		expect(() => pick(config.colours, 'pink', 'colour pair')).toThrow('magenta-lime');
	});
});

describe('masks', () => {
	test('hue and chroma', () => {
		expect(chromaAndHue([255, 0, 255]).hue).toBeCloseTo(328.4, 0);
		expect(chromaAndHue([128, 128, 128]).chroma).toBeCloseTo(0, 3);
	});

	test('each accent belongs to its own mask, and grey and the ivory titles to none', () => {
		const { neon, detail } = colours.masks;
		expect(belongs([230, 50, 220], neon)).toBe(1);
		expect(belongs([230, 50, 220], detail)).toBe(0);
		expect(belongs([215, 235, 45], detail)).toBe(1);
		expect(belongs([215, 235, 45], neon)).toBe(0);
		for (const pixel of [
			[60, 60, 62],
			[236, 228, 215]
		] as [number, number, number][]) {
			expect(belongs(pixel, neon) + belongs(pixel, detail)).toBe(0);
		}
	});

	test('a range can cross 0 degrees', () => {
		const red = {
			hue: [350, 390] as [number, number],
			soft: 5,
			chroma: [0, 0.1] as [number, number]
		};
		expect(belongs([255, 40, 90], red)).toBe(1);
	});

	test('tint changes the colour and keeps the lightness', () => {
		const lum = ([r, g, b]: number[]) => 0.3 * r + 0.59 * g + 0.11 * b;
		for (const pixel of [
			[200, 40, 190],
			[20, 5, 18],
			[250, 200, 250]
		] as [number, number, number][]) {
			expect(lum(tint(pixel, theme.neon))).toBeCloseTo(lum(pixel), 5);
		}
		expect(tint([90, 90, 90], [128, 128, 128]).map(Math.round)).toEqual([90, 90, 90]);
	});

	test('the same draft always gives the same files', async () => {
		// Half grey, half magenta.
		const bar = { width: width / 2, height, channels: 3 as const, background: '#e632dc' };
		const image = await sharp({ create: { ...bar, width, background: '#3c3c3e' } })
			.composite([{ input: await sharp({ create: bar }).png().toBuffer(), left: 0, top: 0 }])
			.png()
			.toBuffer();
		const [one, two] = [
			await makeCover(image, colours, theme),
			await makeCover(image, colours, theme)
		];
		expect(one.cover.equals(two.cover)).toBe(true);
		expect(one.neon.equals(two.neon)).toBe(true);
		expect(one.share.neon).toBeCloseTo(0.5, 2);
		expect(one.share.detail).toBe(0);
		expect(await sharp(one.cover).metadata()).toMatchObject(size);
	}, 30_000);
});

describe('the posts', () => {
	const complete = (scene: Scene) => {
		expect(sceneProblem(scene, config.bases)).toBeUndefined();
		const prompt = promptFor(scene, config.settings.colours);
		expect(prompt).toContain(`"${scene.top}"`);
		expect(prompt).toContain(`"${scene.bottom}"`);
		expect(prompt).not.toMatch(/[{}]/);
	};

	test.each(Object.entries(readQueue()))('%s, waiting, has a post and a scene', (slug, scene) => {
		expect(postSlugs()).toContain(slug);
		complete(scene);
	});

	test('come from both sections, and each name is used once', () => {
		const slugs = postSlugs();
		expect(new Set(slugs).size).toBe(slugs.length);
		expect(new Set(slugs.map(sectionOf))).toEqual(new Set(['blog', 'homelab']));
		expect(() => sectionOf('not-a-post')).toThrow('not-a-post');
	});

	const made = postSlugs().filter((slug) => readRecord(slug));
	test.each(made)("%s's cover.yaml is complete and its files are there", (slug) => {
		const { reviewed, made, credits, ...scene } = readRecord(slug)!;
		complete(scene);
		expect(Object.values(reviewed).map((mark) => typeof mark)).toEqual(['boolean', 'boolean']);
		expect(made.prompt).toContain(`"${scene.top}"`);
		expect(config.colours).toHaveProperty(made.colours);
		expect(Number.isInteger(made.seed)).toBe(true);
		expect(credits.model).toMatchObject({ name: expect.any(String), hash: expect.any(String) });
		for (const file of [
			'cover.avif',
			'cover-neon.webp',
			'cover-detail.webp',
			'cover-original.webp'
		] as const)
			expect(existsSync(coverFile(slug, file)), file).toBe(true);
	});

	test('an original is never published', () => {
		// Every file a glob matches is published, so this one has to leave them out.
		expect(readFileSync('src/lib/markdown/media.ts', 'utf8')).toContain(
			"'!**/cover-{neon,detail,original}.webp'"
		);
	});
});

describe('a scene', () => {
	const scene = { top: 'TWO: PARTS', bottom: "IT'S $& FINE", scene: 'One {detail} cube.' };

	test('keeps only the fields it uses that have text, on one line', () => {
		expect(
			tidyScene({ ...scene, base: 'hub', object: ' ', changes: 'C:\n  D', scene: 'Old.' })
		).toEqual({ top: 'TWO: PARTS', bottom: "IT'S $& FINE", base: 'hub', changes: 'C: D' });
		expect(tidyScene({ ...scene, base: '', object: 'key' })).toEqual(scene);
	});

	test('is the same after saving it, whatever the text has in it', async () => {
		const long =
			`A {detail} cube: "it's" # 1. ${'Then, a long part with words. '.repeat(9)}`.trim();
		for (const text of ['yes', '- a', long, `"${long}"`]) {
			const data = { post: { ...scene, scene: text } };
			expect(parse(await toYaml(data, ' A comment'))).toEqual(data);
		}
	});

	test('says what is wrong with one', () => {
		const problem = (changed: object) => sceneProblem({ ...scene, ...changed }, config.bases);
		expect(problem({})).toBeUndefined();
		expect(problem({ top: ' ' })).toContain('title');
		expect(problem({ top: 'A "B"' })).toContain('"');
		expect(problem({ scene: 'A cube.' })).toContain('{detail}');
		expect(problem({ scene: 'A {detail} {colour} cube.' })).toContain('{colour}');
		expect(problem({ base: 'hub', scene: '' })).toBeUndefined();
		expect(problem({ base: 'toString' })).toContain('toString');
		expect(problem({ base: 'hub', object: '{neon} key' })).toContain('object');
		expect(problem({ base: 'hub', changes: 'A {detail} key.' })).toContain('already');
	});
});

describe('the layout', () => {
	const { layout } = config.settings;
	const titles = { top: 'A', bottom: 'VERY LONG TITLES STILL FIT THE CARD' };
	// A card shows the middle square of the cover.
	const [from, to] = [(width - size.height) / 2, (width + size.height) / 2];

	test('a longer title has a wider bar, up to a limit', () => {
		expect(barWidth('AB', layout)).toBe(2 * layout.letter);
		expect(barWidth(titles.bottom, layout)).toBe(layout.title);
	});

	test('it is as big as a draft, and dark outside the card', async () => {
		const { data, info } = await sharp(await layoutImage(titles, layout, { width, height }))
			.raw()
			.toBuffer({ resolveWithObject: true });
		expect(info).toMatchObject({ width, height, channels: 3 });
		let brightest = 0;
		for (let i = 0; i < data.length; i++) {
			const x = Math.floor(i / 3) % width;
			if (x < from || x >= to) brightest = Math.max(brightest, data[i]);
		}
		expect(brightest).toBeLessThan(30);
		// The bottom title is there.
		expect(data[((height - 100) * width + width / 2) * 3]).toBeGreaterThan(200);
	});

	test('the same titles always give the same picture', async () => {
		const [one, two] = await Promise.all(
			[1, 2].map(() => layoutImage(titles, layout, { width, height }))
		);
		expect(one.equals(two)).toBe(true);
	});
});

describe('alt text', () => {
	const cover = { top: 'DARK MODE', bottom: 'IN CSS', scene: 'A {detail} cube.' };

	test('asks about the scene, without the colours Krea paints with', () => {
		const prompt = altPrompt(cover, config.bases);
		expect(prompt).toContain('A cube.');
		expect(prompt).not.toMatch(/[{}]/);
	});

	test('adds the title to both languages', () => {
		expect(altFrom('A desk with a key.  \n\n"Una mesa con una llave"\n', cover)).toEqual({
			en: 'A desk with a key. Its title says “DARK MODE IN CSS”.',
			es: 'Una mesa con una llave. El título dice «DARK MODE IN CSS».'
		});
	});

	test('fails without both languages', () => {
		expect(() => altFrom('A desk.', cover)).toThrow('A desk.');
	});
});
