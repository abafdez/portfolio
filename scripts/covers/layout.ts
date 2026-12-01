// The rough picture Krea starts from, so a cover fits its card: dark, empty sides, a bar
// where each title goes, and a block for the machine. Krea gets it under a lot of noise
// (SwarmUI's init image), so it only decides where things go: the prompt decides what
// they are and how they look. Words alone didn't keep the sides empty.
// Ordinary code: the same titles and settings always give the same picture.
import sharp from 'sharp';
import type { Scene } from './scene.ts';

export type Layout = {
	creativity: number; // how much of the work Krea does: 0.875 skips 1 step of 8
	title: number; // the widest a title's bar can be
	letter: number; // how wide its bar is for each letter, up to that
	block: number; // how wide the machine's block is
};

const ivory = '#e6ded0';
const bar = { height: 168, margin: 44 };

// How wide a title's bar is.
export const barWidth = (text: string, { title, letter }: Layout) =>
	Math.min(title, text.length * letter);

export function layoutImage(
	{ top, bottom }: Pick<Scene, 'top' | 'bottom'>,
	layout: Layout,
	{ width, height }: { width: number; height: number }
): Promise<Buffer> {
	const middle = width / 2;
	const titleBar = (text: string, y: number) => {
		const w = barWidth(text, layout);
		return `<rect x="${middle - w / 2}" y="${y}" width="${w}" height="${bar.height}" rx="10" fill="${ivory}"/>`;
	};
	// The block's corners, as shares of its width from the middle: left, front, back, right.
	const [left, front, back, right] = [-0.5, -0.15, 0.15, 0.5].map((share) =>
		Math.round(middle + share * layout.block)
	);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
		<defs>
			<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
				<stop offset=".45" stop-color="#030304"/><stop offset="1" stop-color="#0c0c0e"/>
			</linearGradient>
			<radialGradient id="glow">
				<stop offset="0" stop-color="#5a1655" stop-opacity=".55"/>
				<stop offset="1" stop-color="#5a1655" stop-opacity="0"/>
			</radialGradient>
		</defs>
		<rect width="${width}" height="${height}" fill="url(#floor)"/>
		<ellipse cx="${middle}" cy="610" rx="${layout.block * 0.6}" ry="110" fill="url(#glow)"/>
		<path fill="#2b2b2f" d="M${left} 450L${back} 300L${right} 400V540L${front} 670L${left} 570Z"/>
		<path fill="#47474d" d="M${left} 450L${back} 300L${right} 400L${front} 555Z"/>
		<path fill="none" stroke="#e632dc" stroke-width="7"
			d="M${left} 570L${front} 670L${right} 540M${left} 450L${front} 555L${right} 400M${front} 555V670"/>
		${titleBar(top, bar.margin)}
		${titleBar(bottom, height - bar.margin - bar.height)}
	</svg>`;
	// Blurred: Krea would copy sharp edges.
	return sharp(Buffer.from(svg)).removeAlpha().blur(16).png().toBuffer();
}
