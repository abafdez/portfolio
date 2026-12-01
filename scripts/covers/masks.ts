// Turns a draft into a cover the site can recolour. Krea's two accent colours only say
// where the light is: each becomes a mask, and the site fills it with a theme's colour.
//
//   cover.avif          the finished cover in the default theme's colours
//   cover-neon.webp     where the neon is (its alpha channel)
//   cover-detail.webp   where the detail is
//
// Colours are compared in OKLCH, where hue is close to what we see and chroma says how
// strong a colour is. So "magenta, and strong enough" is two numbers.
import sharp from 'sharp';
import type { Colours, Range } from './config.ts';

export const size = { width: 1600, height: 900 };
// Half the size is enough for light, and much smaller to download.
const maskSize = { width: 800, height: 450 };

type Rgb = [number, number, number];

// The 256 values worked out once: there are millions of pixels.
const linear = Array.from({ length: 256 }, (_, value) => {
	const c = value / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

// sRGB (0 to 255) to chroma and hue in OKLCH (https://bottosson.github.io/posts/oklab/).
type ChromaHue = { chroma: number; hue: number };
export function chromaAndHue(rgb: Rgb): ChromaHue {
	const [r, g, b] = rgb.map((value) => linear[value]);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459645 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	return {
		chroma: Math.hypot(a, bb),
		hue: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360
	};
}

// 0 below from, 1 above to, and a smooth curve between them: no hard edges.
export function smoothstep(from: number, to: number, x: number): number {
	const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
	return t * t * (3 - 2 * t);
}

// How much a pixel belongs to a colour, from 0 to 1: its hue has to be in the range and
// its chroma high enough. Grey, black and the ivory title have almost no chroma.
export const belongs = (rgb: Rgb, range: Range) => inRange(chromaAndHue(rgb), range);

function inRange(
	{ chroma, hue }: ChromaHue,
	{ hue: [from, to], soft, chroma: [weak, strong] }: Range
) {
	if (chroma <= weak) return 0;
	// Measured from the middle of the range, the short way round: 350° and 10° are close.
	const middle = (from + to) / 2;
	const away = Math.abs(((hue - middle + 540) % 360) - 180);
	const half = (to - from) / 2;
	return (1 - smoothstep(half, half + soft, away)) * smoothstep(weak, strong, chroma);
}

// Krea's colour also leaves faint traces, like the last of a reflection. They're too weak
// for the mask: recolouring always gives a pixel the new colour's full saturation, so a
// dim floor would glow. They turn grey instead, or magenta would stay in every theme.
const traceOf = (range: Range): Range => ({
	...range,
	soft: range.soft + 10,
	chroma: [0.005, 0.02]
});

// Gives a pixel a colour's hue and saturation but keeps its own lightness: the W3C's
// formulas for mix-blend-mode: color, so this file and the browser agree.
// https://www.w3.org/TR/compositing-1/#blendingnonseparable
const lum = ([r, g, b]: Rgb) => 0.3 * r + 0.59 * g + 0.11 * b;
export function tint(pixel: Rgb, colour: Rgb): Rgb {
	const l = lum(pixel);
	const shift = l - lum(colour);
	let out = colour.map((c) => c + shift) as Rgb;
	const min = Math.min(...out);
	const max = Math.max(...out);
	if (min < 0) out = out.map((c) => l + ((c - l) * l) / (l - min)) as Rgb;
	if (max > 255) out = out.map((c) => l + ((c - l) * (255 - l)) / (max - l)) as Rgb;
	return out;
}

// colours: the pair the draft was made with; theme: the default theme's neon and detail.
export async function makeCover(
	draft: string | Buffer,
	{ masks }: Colours,
	theme: { neon: Rgb; detail: Rgb },
	// AVIF takes seconds to encode, so the picker page shows WebP: same pixels, bigger file.
	format: 'avif' | 'webp' = 'avif'
) {
	const { width, height } = size;
	// 'cover' keeps the width and trims the 12 extra rows, 6 at each edge: nothing is resized.
	const pixels = await sharp(draft)
		.resize(width, height, { fit: 'cover' })
		.removeAlpha()
		.raw()
		.toBuffer();
	const count = width * height;
	const neon = Buffer.alloc(count);
	const detail = Buffer.alloc(count);
	const painted = Buffer.alloc(count * 3);

	const traces = { neon: traceOf(masks.neon), detail: traceOf(masks.detail) };

	for (let i = 0; i < count; i++) {
		const pixel: Rgb = [pixels[i * 3], pixels[i * 3 + 1], pixels[i * 3 + 2]];
		const colour = chromaAndHue(pixel);
		const n = inRange(colour, masks.neon);
		const d = inRange(colour, masks.detail) * (1 - n);
		// Grey: what's left of the traces once the masks have taken their part.
		const g = Math.max(
			0,
			Math.max(inRange(colour, traces.neon), inRange(colour, traces.detail)) - n - d
		);
		const grey = lum(pixel);
		const [neonPixel, detailPixel] = [tint(pixel, theme.neon), tint(pixel, theme.detail)];
		for (let c = 0; c < 3; c++) {
			painted[i * 3 + c] = Math.round(
				pixel[c] * (1 - n - d - g) + grey * g + neonPixel[c] * n + detailPixel[c] * d
			);
		}
		neon[i] = Math.round(n * 255);
		detail[i] = Math.round(d * 255);
	}

	const mask = async (values: Buffer) => {
		const small = await sharp(values, { raw: { width, height, channels: 1 } })
			.resize(maskSize.width, maskSize.height)
			.toColourspace('b-w')
			.raw()
			.toBuffer();
		// CSS masks use alpha, so the values go there. The colour doesn't matter.
		const rgba = Buffer.alloc(small.length * 4);
		for (const [i, value] of small.entries()) rgba[i * 4 + 3] = value;
		return sharp(rgba, { raw: { ...maskSize, channels: 4 } })
			.webp({ quality: 1, alphaQuality: 60 })
			.toBuffer();
	};
	const image = sharp(painted, { raw: { width, height, channels: 3 } });
	return {
		cover: await (
			format === 'avif' ? image.avif({ quality: 80 }) : image.webp({ quality: 90, effort: 0 })
		).toBuffer(),
		neon: await mask(neon),
		detail: await mask(detail),
		// How much of the image each mask covers: a detail near 0 % means it wasn't found.
		share: {
			neon: neon.reduce((sum, v) => sum + v, 0) / 255 / count,
			detail: detail.reduce((sum, v) => sum + v, 0) / 255 / count
		}
	};
}
