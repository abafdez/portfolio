# Drafts to publish

Every post was published on 2026-11-08 (Alfonso's call), all 57 with covers, and the same day Alfonso decided to skip the `<!-- TODO -->`s Claude had left for his own part: all of them were removed from the posts, English and Spanish.

New posts start as drafts in `content/blog/posts/<slug>/` with `draft: true` (dev only). Publishing one is deleting that line; a published post that links to a draft fails the build (`prerender_http_error … was linked from …`). The how-to for images, links and the publishing checklist is in `content/blog/posts/README.md`.

List new drafts here, with their TODOs and the drafts they link to, until they go up.

**2026-11-26 (branch `articles`, Alfonso's call):** the 15 drafts from 2026-11-09 to 2026-11-18 were published **without covers** (the cards show the #tag tile); covers come with the cover pipeline (`design/cover-generation.md`). Their Spanish files are still `reviewed: false`. The spotlight post's update note now links to `2026-11-09-text-never-sits-on-the-grid` instead of the Devlog entry.

- `2026-11-09-what-the-mit-licence-asks`: porting MIT code and what its licence asks. Links to the Base64 draft: **publish both together** (a published post can't link to a draft).
- `2026-11-09-base64-encodes-bytes-not-text`: `btoa()` and UTF-8, `TextDecoder` `fatal`, base64url, data URLs. Links back to the licence draft.
- Both have screenshots Claude took (no personal data), no cover yet, and `.es.md` translations with `reviewed: false`.
- `2026-11-09-plain-text-is-utf-8` (Alfonso asked for it): characters vs code points vs bytes, mojibake, how UTF-8 works (worked example for ©), `<meta charset>`, UTF-16 in JavaScript. Mentions Dylan Beattie's talk through a `yt` block; its thumbnail `plain-text-talk.jpg` is NDC's own picture from i.ytimg.com (used to link to their video; replace it if you'd rather not). Links to the Base64 draft: publish together.
- `2026-11-09-text-never-sits-on-the-grid`: the grid readability audit and the sheet rule; before/after screenshots Claude took. Links to the published spotlight post. When it goes up, the spotlight post's update note (which points at the Devlog entry) can link to it instead.

## Phase 11 (CMS), 2026-11-09

- `2026-11-09-a-cms-that-only-changes-what-you-edit`: Sveltia CMS's first save rewrote untouched lines; our own file format and the save-everything test. Links to the preview draft below: **publish both together**. No cover, `.es.md` with `reviewed: false`.
- `2026-11-10-a-preview-built-from-my-own-build`: the CMS preview in four tries (real page as saved, live real page with a hidden `.preview.md`, the build's own plugins in the browser, then the site's own `Markdown.svelte` mounted live after the svelte-markdown switch, which made the live real page unnecessary: removed). No cover, no links to drafts, `.es.md` with `reviewed: false`.

## svelte-markdown instead of mdsvex, 2026-11-11 (branch `spike/svelte-markdown`)

- `2026-11-11-markdown-drawn-by-my-own-components`: why and how mdsvex was replaced (the comparison first, our own token pass, strict HTML, server render + `{@html}`, the CMS mounting the same components, two glob traps, the weight numbers). Links to the preview draft above: **publish together** (or after it). No cover, `.es.md` with `reviewed: false`. Only makes sense if the branch is merged.
- `2026-11-11-a-cms-from-npm-and-three-traps`: the CMS imported from npm (the top-level-await deadlock with `DOMContentLoaded`, Vite's optimizer losing Sveltia's assets, the React effect that returned the props) and what was deleted. Links to the preview draft above: **publish together** (or after it). No cover, `.es.md` with `reviewed: false`.
- The same branch added a dated "Update (2026-11-11)" note to eight published posts that described mdsvex (markdown-with-mdsvex, markdown-links-with-an-mdsvex-layout, images-next-to-the-post, shiki-with-design-tokens, linkable-headings-in-markdown, components-in-code-blocks, callouts-that-read-well-everywhere, videos-in-markdown-posts), English and Spanish. They don't link to drafts.

## 2026-11-18 (branch `feat/image-cache`)

All seven have an `.es.md` with `reviewed: false`, no cover, and screenshots Claude took (no personal data beyond Alfonso's public photo). None links to a draft, so each can go up on its own.

- `2026-11-18-minigames-on-a-404-page`: the four 404 variants, how the 404 works on GitHub Pages, rules without a canvas, `role="application"`, the project page. Screenshot of the project page.
- `2026-11-18-least-privilege-for-a-pages-workflow`: the build job that could push, the separate image-cache job, SHA pins + Dependabot, concurrency, the faster Playwright run. **Publish after the workflow change has run on `main` once.**
- `2026-11-18-a-light-theme-that-looks-like-paper`: the engineering-pad tokens, the brand grid in every theme, the spotlight contrast fix. Screenshot of a post in light.
- `2026-11-18-static-search-with-pagefind`: what's indexed, two languages, why preview didn't work, animating the popover, the result morph trap. Two screenshots.
- `2026-11-18-zoom-for-a-wider-reading-column`: wider pages, `zoom` for the reading column, the text size control, the Devlog font. Screenshot at 1920.
- `2026-11-18-a-hire-me-panel-with-five-looks`: the handle, the sheet, the five looks, the tilt overflow fix. Three screenshots. **Mentions "open to work": publish only if you're fine saying so.**
- `2026-11-18-a-cms-on-github-pages`: the second Vite build, the covers swap, what the authenticator Worker does, the shared-origin caveat. **Publish once GitHub sign-in works on the live site** (the Worker and GitHub App exist).

## 2026-11-19 (branch `feat/covers-icons-and-motion`)

- `2026-11-19-a-timeline-that-fills-as-you-read`: the Devlog timeline's three scroll-driven animations, the `view(50% 50%)` inset trick, the wipe's clip room for the dot. Screenshot Claude took. No cover, `.es.md` with `reviewed: false`, no links to drafts.
- `2026-11-19-an-icon-picker-inside-sveltia-cms`: a Svelte field inside Sveltia's React, the Lucide names from the package's files through a virtual module. Screenshot Claude took (Sveltia's test backend). No cover, `.es.md` with `reviewed: false`.
- `2026-11-19-site-settings-without-a-yaml-parser`: `content/site.yaml` as a singleton, the `?data` Vite plugin, the build-time checks, empty fields left out. No cover, `.es.md` with `reviewed: false`. **Publish after a real save from the CMS has worked** (the singleton with our `list` format).

## The mdsvex switch, 2026-11-26 (branch `feat/mdsvex`)

All four only make sense once `feat/mdsvex` is merged. Each has an `.es.md` with `reviewed: false`, no cover and no screenshots.

- `2026-11-26-code-colours-as-classes`: twinkleplop instead of Shiki: classes instead of inline styles, synchronous languages, per-language rules (`data-lang`), the character-by-character comparison (86.9 %). No links to drafts.
- `2026-11-26-back-to-mdsvex-measured`: why mdsvex again, the block-by-block comparison (158 of 158 in each language), PFM's dialect, parse plugins, links per language at run time, block files through plugin data, the enhanced-img clash, directives next. Links to the published svelte-markdown post only.
- `2026-11-26-a-cms-preview-that-compiles-svelte`: the preview compiling mdsvex + Svelte in the browser, blob modules, the private runtime import, 72 of 72 identical, why braces are banned. No links to drafts.
- `2026-11-26-a-glob-is-a-list-you-ship`: Lighthouse after the switch, the two leaks (a glob of every body, the YAML parser) and the numbers before and after. Links to `back-to-mdsvex-measured`: **publish together** (or after it).

## Directives and live demos, 2026-11-27 (branch `feat/directives`, stacked on `feat/mdsvex`)

- `2026-11-27-components-as-directives`: what directives are, and every one the site has (`:kbd`, `:::details`, `:::compare`, mdsvex's steps, tabs and toc), each used in the post itself; the `keys` trick; what GitHub and Obsidian show. No links to drafts. Needs `feat/mdsvex` and `feat/directives` merged.
- `2026-11-27-live-demos-in-posts`: ` ```svelte run ` blocks, `run=client`, `:::demo`, and the CMS preview's sandboxed frame (opaque origin, CORS from `null`, the hostile-demo test, the `parent` surprise). No links to drafts. Same branches.

## Covers, 2026-11-30 (branch `feat/cover-generation`)

**2026-12-01 (Alfonso's call):** `draft: true` was removed from all seven. They go live when the branch is merged and deployed. Every post has its cover now, so "no cover yet" below is out of date. No cover's alt text has its review mark yet.

- `2026-11-30-blog-covers-from-my-own-gpu`: choosing Krea 2 by its licence, CFG 0 and CFG 1, the pagefile, what the prompt words and each LoRA did, titles, size, `:::image-slider` and `:::image-picker`, and the first 24 covers. It has 33 images made with Krea 2 (no embedded prompts) and no cover, plus an `.es.md` with `reviewed: false`. It links to the published directives post and to the two drafts below: **publish all three together.** Octane Render's author is credited, as its licence asks. **Before publishing:** read Krea's acceptable use policy, and check that the memory numbers and the PC details are fine to share. Needs the branch merged.
- `2026-11-30-fewer-things-clearer-titles`: why the toy style went, five styles with the same diagram, the calmer background, the title wording, colours checked in grey, and one colour for one idea. It has a cover and 18 images, and an `.es.md` with `reviewed: false`. Links to the other two.
- `2026-11-30-covers-that-change-with-the-theme`: why `hue-rotate()` and AI masks don't work for this, choosing colours for the masks, OKLCH, `mix-blend-mode: color`, the fallback, the number that looked better than the picture, and the glow. It has a cover and a `:::theme-demo`, and an `.es.md` with `reviewed: false`. Links to the toy-to-hardware post above. **Before publishing:** check it in Firefox and Safari.
- `2026-11-30-a-small-tool-only-i-can-open`: the cover picker, why it's a dev-only Vite plugin, keeping other sites out, running the same command as the terminal, and testing Stop without a GPU. No cover yet, `.es.md` with `reviewed: false`. Links to the themed covers post: **publish it with or after that one, together with `2026-11-30-keep-the-recipe-with-the-picture`.**
- `2026-11-30-my-image-model-can-also-read`: Krea's text encoder as a local alt text writer, what worked and what didn't, and why a person still checks it. No cover yet, `.es.md` with `reviewed: false`. Links to the picker post: **publish it with or after that one.**
- `2026-11-30-keep-the-recipe-with-the-picture`: where a generated cover's prompt, credits and original live, why they aren't in the frontmatter, and checking them before deleting the old folder. No cover yet, `.es.md` with `reviewed: false`. It links to the picker, themed covers and glob posts, and the picker post links back to it: **publish it with the picker post, with or after the others.**
- `2026-12-01-dont-describe-the-layout-draw-it`: giving an image model a rough layout to start from (img2img), what didn't work, and how the fit was measured. No cover yet, `.es.md` with `reviewed: false`. Links to the themed covers post: **publish it with or after that one.**

## Live preview, 2026-12-28 (branch `feat/live-preview`)

- `2026-12-28-live-preview-in-sveltia-cms`: Sveltia CMS's Live Preview protocol on a static SvelteKit + mdsvex site (`editor.live_preview`, `preview_path`, `MessageChannel` handshake, opaque-origin asset URLs, dynamic `mdsvex` compilation, 404 fallback for new drafts, and `svelte/internal/init-operations` for Svelte 5.63). No cover yet, no links to drafts, `.es.md` with `reviewed: false`.

## The homelab section, 2026-11-29 (branch `feat/homelab`)

- `2026-11-29-a-code-sample-that-named-my-drafts`: the drafts plugin changed its marker inside a published code sample, the fix, and searching a build's output. No links to drafts, no cover, `.es.md` with `reviewed: false`. **Publish after the fix is live.**
- The homelab posts have their own list: [homelab-series.md](homelab-series.md).
