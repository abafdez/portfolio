// What the picker's server (server.ts) and its page (Covergen.svelte) tell each other.
import type { CoverRecord, Section } from '../../../scripts/covers/library.ts';
import type { Bases, Scene } from '../../../scripts/covers/scene.ts';

export type Draft = {
	seed: number;
	// Changes when the file or the mask settings do, so the browser asks for it again.
	version: string;
	steps: number;
	layout: boolean; // it started from the layout that keeps the sides empty
	outdated: boolean; // the scene or the style has changed since
};

export type Post = {
	slug: string;
	title: string;
	section: Section;
	scene?: Scene;
	drafts: Draft[];
	// On the list of covers to make (content/covers.yaml), and why, if it says.
	waiting: boolean;
	reason?: string;
	// Its cover.yaml. Covers from before Krea have none. oldStyle: today's scene and style
	// would give another prompt.
	record?: Pick<CoverRecord, 'reviewed' | 'made' | 'credits'> & { oldStyle: boolean };
	// The cover it has now. Older ones have no masks.
	cover?: { version: string; masks: boolean };
	alt: Alt;
};

// The command being run, or the last one.
export type Job = { command: string; log: string[]; running: boolean; failed: boolean };

export type Overview = {
	posts: Post[];
	bases: Bases;
	steps: number;
	job?: Job;
	busy: boolean; // also when the drafts are being made from a terminal
};

// A cover's alt text. No es: the post has no Spanish file.
export type Alt = { en: string; es?: string };

export type DraftOptions = {
	posts: string[];
	seeds: number;
	from: number | 'next';
	steps: number;
	layout: boolean;
	keep: boolean;
	free: boolean;
};
