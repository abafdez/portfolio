// A cover's scene, without reading any file, so the picker page can use it too.
// What a cover shows: a whole scene, or a base machine with its bright object and changes.
export type Scene = {
	top: string;
	bottom: string;
	scene?: string;
	base?: string;
	object?: string;
	changes?: string;
};
export type Bases = Record<string, string>;

// An entry by its name, or an error that lists the ones there are.
export function pick<T>(list: Record<string, T>, name: string, what: string): T {
	if (!Object.hasOwn(list, name)) {
		throw new Error(
			`covers.yaml has no ${what} "${name}". It has:\n  ${Object.keys(list).join('\n  ')}`
		);
	}
	return list[name];
}

// A cover's scene as one text: its own, or its base with its object and changes.
// {detail} and {neon} stay, for promptFor() to fill in.
export function sceneText({ scene, base, object, changes }: Scene, bases: Bases): string {
	if (!base) return scene ?? '';
	const text = pick(bases, base, 'base').replace('{object}', () => object || 'cube');
	return changes ? `${text} ${changes}` : text;
}

// What's wrong with a scene, or undefined if nothing.
export function sceneProblem(cover: Scene, bases: Bases): string | undefined {
	const { top, bottom, base, object = '', changes = '' } = cover;
	if (!top.trim() || !bottom.trim()) return 'Both title lines need some text';
	// The prompt puts the titles in quotes, and fills in {words}.
	if (/["{}\n]/.test(top + bottom)) return `A title can't have ", { or } in it`;
	if (base && !Object.hasOwn(bases, base)) return `There's no base "${base}"`;
	if (base && /[{}]/.test(object)) return `The bright object can't have { or } in it`;
	// The base already has one: a second bright object would compete with it.
	if (base && changes.includes('{detail}'))
		return 'The base already has its {detail} object: change the object instead';
	const scene = sceneText(cover, bases);
	if (!scene.includes('{detail}')) return 'The scene needs one {detail} object';
	const unknown = scene.match(/\{(?!(?:detail|neon)\})[^}]*\}?/);
	if (unknown) return `${unknown[0]} isn't a colour: use {detail} or {neon}`;
}
