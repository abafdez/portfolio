import { describe, expect, it } from 'vitest';
import { buildAssetMap, resolveLiveAsset, type LiveAsset } from './live-preview.svelte.ts';

describe('live-preview asset mapping', () => {
	it('maps path, basename, ./basename, and parent blob URL to local object URLs', () => {
		const file = new File(['hello'], 'diagram.png', { type: 'image/png' });
		const assets: LiveAsset[] = [
			{
				path: 'content/blog/posts/2026-12-28-test/diagram.png',
				url: 'blob:http://localhost:5173/parent-123',
				file
			}
		];

		let count = 0;
		const { map, created } = buildAssetMap(assets, () => `blob:null/local-${++count}`);

		expect(created).toEqual(['blob:null/local-1']);
		expect(map.get('content/blog/posts/2026-12-28-test/diagram.png')).toBe('blob:null/local-1');
		expect(map.get('blob:http://localhost:5173/parent-123')).toBe('blob:null/local-1');
		expect(map.get('diagram.png')).toBe('blob:null/local-1');
		expect(map.get('./diagram.png')).toBe('blob:null/local-1');
	});

	it('resolveLiveAsset falls back to built media when no live asset matches', () => {
		expect(resolveLiveAsset('./saved.png', { './saved.png': '/_app/immutable/saved.png' })).toBe(
			'/_app/immutable/saved.png'
		);
		expect(resolveLiveAsset('./missing.png', {})).toBe('');
	});
});
