// What the picker's server (server.ts) and its page (Covergen.svelte) tell each other.
import type { Bases, Scene } from '../../../scripts/covers/scene.ts';

export type Draft = {
	seed: number;
	rejected: boolean;
	// Changes when the file or the mask settings do, so the browser asks for it again.
	version: string;
	// Only for drafts that say how they were made: newer ones.
	steps?: number;
	outdated?: boolean; // the scene or the style has changed since
};

export type Post = {
	slug: string;
	title: string;
	scene?: Scene;
	drafts: Draft[];
	retry: boolean;
	used?: number; // the draft its cover was made from, if it's known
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
	keep: boolean;
	free: boolean;
};
