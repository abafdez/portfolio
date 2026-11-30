import { describe, expect, test } from 'vitest';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { config, configFile, pick, promptFor, sceneProblem, withScene } from './config.ts';
import { namesIn, withPost } from './library.ts';
import { belongs, chromaAndHue, makeCover, size, tint } from './masks.ts';

const colours = config.colours[config.settings.colours];
const { theme, width, height } = config.settings;

describe('covers.yaml', () => {
	test('a draft holds a whole cover, in sizes the model accepts', () => {
		expect([width % 16, height % 16]).toEqual([0, 0]);
		expect(width).toBe(size.width);
		expect(height).toBeGreaterThanOrEqual(size.height);
	});

	test.each(Object.keys(config.covers))('%s has a post and a complete prompt', (slug) => {
		expect(existsSync(`content/blog/posts/${slug}/${slug}.md`)).toBe(true);
		const prompt = promptFor(slug, config.settings.colours);
		expect(prompt).toContain(`"${config.covers[slug].top}"`);
		expect(prompt).toContain(`"${config.covers[slug].bottom}"`);
		expect(prompt).not.toMatch(/[{}]/);
		// The scene says which object has the detail colour.
		expect(config.covers[slug].scene).toContain('{detail}');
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

describe('changing a scene', () => {
	const yaml = readFileSync(configFile, 'utf8');
	const slug = '2026-11-26-a-glob-is-a-list-you-ship';
	const scene = { top: 'TWO: PARTS', bottom: "IT'S $& FINE", scene: 'One {detail} cube.' };

	test('changes only its own lines, whatever the text has in it', () => {
		const out = withScene(yaml, slug, scene);
		const [start, end] = [
			yaml.indexOf(`  ${slug}:`),
			yaml.indexOf('\n  2026', yaml.indexOf(`  ${slug}:`))
		];
		expect(out.startsWith(yaml.slice(0, start))).toBe(true);
		expect(out.endsWith(yaml.slice(end))).toBe(true);
		expect(out).toContain(`top: "TWO: PARTS"\n    bottom: "IT'S $& FINE"`);
	});

	test('adds a new one at the end', () => {
		expect(withScene(yaml, '2026-12-01-new', scene).startsWith(yaml.trimEnd())).toBe(true);
	});

	test('says what is wrong with one', () => {
		expect(sceneProblem(scene)).toBeUndefined();
		expect(sceneProblem({ ...scene, top: ' ' })).toContain('title');
		expect(sceneProblem({ ...scene, top: 'A "B"' })).toContain('"');
		expect(sceneProblem({ ...scene, scene: 'A cube.' })).toContain('{detail}');
		expect(sceneProblem({ ...scene, scene: 'A {detail} {colour} cube.' })).toContain('{colour}');
	});
});

test('a list of posts: adding and removing keeps the rest', () => {
	const list = '# wide titles\none 5001\ntwo\n';
	expect(namesIn(list)).toEqual(['one', 'two']);
	expect(withPost(list, 'three', true)).toBe(`${list}three\n`);
	expect(withPost(list, 'one', true)).toBe(list);
	expect(withPost(list, 'one', false)).toBe('# wide titles\ntwo\n');
	expect(withPost('one\n', 'one', false)).toBe('');
});
