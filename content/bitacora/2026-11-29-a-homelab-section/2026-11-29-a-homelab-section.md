---
title: A homelab section, and a code sample that named my drafts
date: 2026-11-29
tags: [sveltekit, cms, content, privacy]
---

## What we did

- Added a **homelab section** at `/homelab`, with the blog's format: the same fields, drafts, covers, tags and Spanish translations. Posts go in `content/homelab/`. The nav, breadcrumbs, sitemap and search include it.
- Added a **Homelab collection** to Sveltia, with the same fields and live preview as blog posts.
- Planned **a series of 13 posts** (`.claude/homelab-series.md`) and wrote down what must never be in one (`content/homelab/README.md`).
- Made the nav pills tighter below 90rem, because a seventh link made the header taller.

## What I learned

- **`draft: true` hides a post from the site, not from a public repo.** The text and images are on GitHub once they're pushed, and a later fix doesn't remove them from the history. A post has to be cleaned before its first commit.
- **A list of what's on hold says something too.** A title marked "waiting" can point at what isn't finished, so the repo only lists posts that are safe to publish.
- **A section with only drafts has no post pages in a build.** SvelteKit fails on `[slug]` and `tags/[tag]` routes that it never reaches. `handleUnseenRoutes` lets only those two through, until the first post is published.

## Problems & fixes

- **Draft folder names got into the build.** I built with a throwaway draft and searched the output for its name. It was in a published post: the drafts plugin replaces a marker with a list of draft folders in every file, and that post shows the marker in a code sample. The plugin now skips markdown, with a test. After the fix, the same search found nothing.

## Links

- [SvelteKit: prerender options](https://svelte.dev/docs/kit/configuration#prerender)
- [Vite: the transform hook](https://vite.dev/guide/api-plugin)
- [Sveltia CMS docs](https://sveltiacms.app/en/docs)

## Next

- Write the first homelab post.
