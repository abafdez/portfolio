// The page's side of the API (plugin.ts). Every change answers with the new overview.
import type { Overview } from './types.ts';

async function read(response: Response): Promise<Overview> {
	const answer = await response.json();
	if (!response.ok) throw new Error(answer.error);
	return answer;
}

export const getOverview = async () => read(await fetch('/covergen/api/overview'));

export const send = async (action: string, body: object = {}) =>
	read(
		await fetch(`/covergen/api/${action}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		})
	);

export type Part = 'cover' | 'neon' | 'detail' | 'draft';

export const draftPicture = (slug: string, draft: { seed: number; version: string }, part: Part) =>
	`/covergen/api/image/${slug}/${draft.seed}/${part}?${draft.version}`;

export const currentPicture = (
	slug: string,
	cover: { version: string },
	part: Exclude<Part, 'draft'>
) => `/covergen/api/current/${slug}/${part}?${cover.version}`;
