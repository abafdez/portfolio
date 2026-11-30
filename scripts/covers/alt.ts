// What to ask Krea's text encoder for a cover's alt text, and how to read its answer.
import { sceneText, type Bases, type Scene } from './scene.ts';

// With the scene, it names the parts. With only the image, it's vague ("several connected
// modules"). One request for both languages: translating in a second one was worse.
export function altPrompt(cover: Scene, bases: Bases): string {
	// Without the colours: each theme changes them.
	const scene = sceneText(cover, bases).replace(/\{\w+\} ?/g, '');
	return `You write alt text for a blog post's cover image: what it shows, for someone who can't see it.
The image is a realistic 3D render of a small machine, with a title in big letters.
It was made from this description, but the image may be missing some parts: ${scene}
Describe the machine in one sentence of 20 to 35 words, with only the parts you can see in the image. Start with what the machine is, not "An image of". Don't say what it's for, and don't mention the title, colours, lights, materials, the background or the style.
Answer with exactly two lines. Line 1 is the sentence in English. Line 2 is the same sentence in natural Spanish from Spain. No quotes or labels.`;
}

// Adds the title here, because the model could misspell it.
export function altFrom(answer: string, { top, bottom }: Scene): { en: string; es: string } {
	const lines = answer
		.split('\n')
		.map((line) => line.trim().replace(/^["“«]|["”»]$/g, ''))
		.filter(Boolean)
		.map((line) => (/[.!?]$/.test(line) ? line : `${line}.`));
	if (lines.length !== 2) throw new Error(`Expected a line in each language, not: ${answer}`);
	return {
		en: `${lines[0]} Its title says “${top} ${bottom}”.`,
		es: `${lines[1]} El título dice «${top} ${bottom}».`
	};
}
