// What the picker's server (server.ts) and its page (Covergen.svelte) tell each other.
import type { Scene } from '../../../scripts/covers/config.ts';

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
	alt: { en: string; es?: string }; // no es: no Spanish file
};

// The command being run, or the last one.
export type Job = { command: string; log: string[]; running: boolean; failed: boolean };

export type Overview = {
	posts: Post[];
	steps: number;
	job?: Job;
	busy: boolean; // also when the drafts are being made from a terminal
};

export type DraftOptions = {
	posts: string[];
	seeds: number;
	from: number | 'next';
	steps: number;
	keep: boolean;
	free: boolean;
};
