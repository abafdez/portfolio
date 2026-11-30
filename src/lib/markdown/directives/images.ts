// What :::image-slider and :::image-picker share. The directives plugin
// (../directives-plugin.ts) turns the markdown images inside into this list, as JSON:
// a directive's props are always strings.
export type BlockImage = { src: string; alt: string; label: string };
export const readImages = (json: string): BlockImage[] => JSON.parse(json);

// The picker's choice: the positions of the two images being compared.
export type Slot = 'a' | 'b';
export type Choice = Record<Slot, number>;

export const swap = ({ a, b }: Choice): Choice => ({ a: b, b: a });

// Puts an image in a slot. If it's already in the other slot, the two change places,
// so A and B are never the same image.
export function pick(choice: Choice, slot: Slot, image: number): Choice {
	const other: Slot = slot === 'a' ? 'b' : 'a';
	return choice[other] === image ? swap(choice) : { ...choice, [slot]: image };
}
