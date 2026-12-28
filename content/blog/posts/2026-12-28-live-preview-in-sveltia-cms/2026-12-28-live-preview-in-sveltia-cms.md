---
title: Live preview in Sveltia CMS on a static SvelteKit site
draft: true
date: 2026-12-28
tags: [cms, sveltia, sveltekit, mdsvex]
description: Wiring Sveltia CMS's Live Preview protocol into a static SvelteKit and mdsvex site, with opaque-origin assets, 404 fallbacks for new drafts, and zero bundle cost for visitors.
---

My CMS preview used to render a lookalike of a post inside Sveltia's own frame. It worked, but it had no site header, no footer, no `<Blueprint />` background, and Awesome lists only updated after saving.

Sveltia CMS's [Live Preview protocol](https://sveltiacms.app/docs/api/live-preview) flips that around: the CMS loads the **real site page** in an iframe and streams unsaved edits over a `MessageChannel`. Making that work on a static SvelteKit + `mdsvex` site took a few extra pieces beyond the basic guide.

## Turning live preview on in `config.yml`

Two settings are needed in `src/lib/cms/config.yml`. First, each collection gets a `preview_path`, and `i18n` gets `omit_default_locale_from_preview_path: true` so English pages resolve to `/blog/...` while Spanish pages resolve to `/es/blog/...`:

```yaml
i18n:
  structure: multiple_files
  locales: [en, es]
  default_locale: en
  omit_default_locale_from_file_path: true
  omit_default_locale_from_preview_path: true

collections:
  - name: posts
    preview_path: '/{{locale}}/blog/{{slug}}'
```

Second, Sveltia checks `editor.live_preview: true` before it enables the live preview pane. Without it, `preview_path` is ignored and the editor stays on the fallback preview template.

In `src/lib/cms/main.ts`, `import.meta.env.DEV` also overrides `config.site_url = location.origin` so local editing points at the Vite dev server instead of GitHub Pages.

## The `MessageChannel` handshake

When the site loads inside an iframe (`window.parent !== window`), `src/lib/live-preview.svelte.ts` opens a `MessageChannel` and posts `{ type: 'sveltia-cms:ready', version: 1 }` to the parent window along with `port2`.

Over `port1`, it handles four things:

- **`sveltia-cms:ping`**: replies immediately with `sveltia-cms:pong` so Sveltia knows the frame is still alive.
- **`sveltia-cms:entry`**: stores the incoming `version: 1` draft payload in a Svelte `$state.raw` rune.
- **`sveltia-cms:scroll-to`**: scrolls `[data-key-path="..."]` into view when you focus a field in the editor.
- **`sveltia-cms:focus`**: posts the clicked `[data-key-path]` back to the CMS when you click a heading, tag list, or body in the preview.

Because the real header, footer, and breadcrumbs stay visible, a capture-phase listener calls `event.preventDefault()` on non-`#` links, middle-clicks, and form submits so clicking around the preview never navigates the iframe away from the entry.

## Opaque origins and unsaved images

When the CMS and the preview share an origin, Sveltia sandboxes the iframe _without_ `allow-same-origin`. That gives the iframe an opaque `null` origin, which means `blob:` URLs created in the parent CMS window aren't guaranteed to resolve inside the frame.

Instead, `buildAssetMap()` takes the `File` objects from `message.assets`, calls `URL.createObjectURL(asset.file)` inside the iframe itself, and indexes each one by `./filename`, full repo path, and the parent's `blob:` URL. Previous object URLs are revoked on each update and on cleanup.

## Compiling `mdsvex` only when previewing

Plain text fields like `title`, `description`, `date`, and `tags` can update directly through Svelte props. The markdown `body` is different: on this site, posts are compiled by `mdsvex` into Svelte components with custom callouts, directives, and sandboxed `svelte run` demos.

`LiveArticle.svelte` keeps the normal visitor bundle untouched by dynamically importing `src/lib/cms/mdsvex.svelte.ts` (`compilePost`) **only** when `liveEntry` is active, debounced by 150 ms. If a build check fails (such as raw HTML or an unknown callout), the preview displays the compiler error inline instead of crashing.

> [!NOTE]
> Updating Svelte to 5.63.0 caused compiled client modules to emit `import 'svelte/internal/init-operations'`. Adding it to `svelte-runtime.ts`, `mdsvex.svelte.ts`, and `demo-runner.ts` fixed the `blobModules` import error in both live previews and sandboxed demos.

## New drafts and 404 routes

A brand-new post (`isNew: true`) or an unbuilt draft doesn't exist on disk or in a static `adapter-static` build yet, so navigating the preview iframe to its URL lands on `+error.svelte`.

Checking `getLiveEntry()` inside `+error.svelte` lets those 404 routes render `LiveArticle` or `LiveAwesome` directly once the CMS sends the draft payload, while keeping the normal 404 page for everyone else.
