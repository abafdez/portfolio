import { error } from '@sveltejs/kit';
import { inLocale, homelabTagged, homelabTags } from '#lib/content.ts';
import { withCover } from '#lib/covers.server.ts';
import { localeOf } from '#lib/i18n/locales.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// One page per tag. In a build homelabTags has no draft-only tags, so none get a page.
export const entries: EntryGenerator = () => homelabTags.map((tag) => ({ tag }));

export const load: PageServerLoad = async ({ params, url }) => {
	const posts = await Promise.all(
		homelabTagged(params.tag).map((post) => withCover(inLocale(post, localeOf(url))))
	);
	if (!posts.length) error(404, 'No homelab posts with that tag');
	// Grouped by year like /homelab, which also gives the cards (h3) a heading (h2) above.
	return {
		tag: params.tag,
		crumb: `#${params.tag}`,
		count: posts.length,
		years: [...Map.groupBy(posts, (post) => post.date.slice(0, 4))]
	};
};
