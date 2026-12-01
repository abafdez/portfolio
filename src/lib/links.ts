import type { RouteId } from '$app/types';
import { m, route } from '#lib/i18n/index.ts';
import { site } from '#lib/site.ts';

// The routes resolve() can build from the id alone: those without a [param].
// '/devlog/[slug]' needs a slug too, so it's left out.
export type RouteWithoutParams = Exclude<RouteId, `${string}[${string}`>;

// A link is either a route on this site (checked by the type system and passed
// through resolve()) or an external https URL. Never both.
export type Link =
	{ label: string; route: RouteWithoutParams } | { label: string; url: `https://${string}` };

// Shared by the hero and the footer, so a profile URL only lives in one place.
// `satisfies` checks each entry is a valid Link but keeps the exact type, so code
// using profiles knows every entry has a url (with `: Link[]` it could be a route).
export const profiles = [
	{ label: 'GitHub', url: site.github },
	{ label: 'LinkedIn', url: site.linkedin }
] as const satisfies readonly Link[];

// This site's code, on GitHub. sourceUrl() links a file or folder in it, as it is on main:
// 'src/lib/projects/contrast' -> https://github.com/abafdez/portfolio/tree/main/src/lib/projects/contrast
// GitHub shows a folder under /tree/ and a file under /blob/ (a name with a dot is a file).
// The hire panel's email button (Footer.svelte), from the site settings: empty, no button.
// In two halves, joined in the browser once the page runs, so the address isn't in the
// HTML that address scrapers read (it's still in the JavaScript and in content/site.yaml).
// GitHub's private noreply address can't be used: it receives nothing.
const [user = '', domain = ''] = site.email.split('@');
export const email = { user, domain };

export const repository = 'https://github.com/abafdez/portfolio';
export const sourceUrl = (path: string): `https://${string}` =>
	`${repository}/${/\.[a-z]+$/.test(path) ? 'blob' : 'tree'}/main/${path}` as const;

// The site's sections, in nav order. The nav links them; the breadcrumbs name the one
// a nested page belongs to. label is a message (a function), so it's in the language of
// the page that calls it, not of whichever page loaded this module first.
export const sections: { href: RouteWithoutParams; label: () => string }[] = [
	{ href: '/', label: m.navHome },
	{ href: '/blog', label: m.navBlog },
	{ href: '/homelab', label: m.navHomelab },
	{ href: '/awesome', label: m.navAwesome },
	{ href: '/projects', label: m.navProjects },
	{ href: '/about', label: m.navAbout },
	{ href: '/devlog', label: m.navDevlog }
];

// Is this route a page inside the section, not the section itself? '/projects/cv' and
// '/blog/[slug]' are inside '/projects' and '/blog'. Home isn't a section anything is
// inside: every route starts with /. It compares route ids (page.route.id), not URLs:
// while prerendering, resolve() gives relative links ('../projects') that never match
// page.url.pathname. A route id has no base path and is the same on server and client.
// null is a page with no route (a 404).
export const isInside = (href: RouteWithoutParams, routeId: string | null) =>
	href !== '/' && !!routeId?.startsWith(`${href}/`);

// A tag's page, in the blog, the homelab section or the Devlog. Cards and headers take these as tagHref to
// link their tags. In the page's language.
export const blogTag = (tag: string) => route('/blog/tags/[tag]', { tag });
export const homelabTag = (tag: string) => route('/homelab/tags/[tag]', { tag });
export const devlogTag = (tag: string) => route('/devlog/tags/[tag]', { tag });
