---
title: Live preview in Sveltia CMS
date: 2026-12-28
tags: [cms, sveltia, sveltekit]
---

## What we did

- Enabled Sveltia CMS's Live Preview (`editor.live_preview: true` and `preview_path` for `posts`, `homelab`, `devlog`, `awesome`, and `site`, with `omit_default_locale_from_preview_path: true`).
- Overrode `config.site_url` to `location.origin` in dev (`src/lib/cms/main.ts`) so the CMS preview iframe loads from the local server instead of GitHub Pages.
- Added the Live Preview protocol client in `src/lib/live-preview.svelte.ts` and connected it in `src/routes/+layout.svelte`: `MessageChannel` handshake (`sveltia-cms:ready`), keep-alive (`sveltia-cms:ping` / `sveltia-cms:pong`), draft updates (`sveltia-cms:entry`), scroll sync (`sveltia-cms:scroll-to`), click-to-focus (`sveltia-cms:focus`), and local `URL.createObjectURL` asset mapping for unsaved uploads.
- Added `LiveArticle.svelte` and `LiveAwesome.svelte` so posts, devlog entries, homelab posts, and Awesome lists update live inside the real site layout, plus a fallback in `+error.svelte` for brand-new unsaved entries.
- Kept the site header, footer, and `<Blueprint />` background visible in the preview while preventing accidental link navigation (`click` and `auxclick` on non-`#` links, plus `submit`).

## What I learned

- Setting `preview_path` alone is not enough in `@sveltia/cms`: `editor.live_preview: true` must also be enabled for `canLivePreview` to turn on.
- When the preview page and the CMS share an origin, Sveltia sandboxes the iframe without `allow-same-origin`, giving it an opaque `null` origin. Unsaved `File` objects sent over `MessageChannel` need fresh `URL.createObjectURL()` URLs created inside the iframe.
- Dynamically importing `mdsvex.svelte.ts` inside `LiveArticle.svelte` only when live preview is active keeps the compiler out of the bundle for normal visitors.

## Problems & fixes

- **Svelte 5.63.0 `init-operations` error:** Upgrading Svelte caused compiled client components to emit `import 'svelte/internal/init-operations'`, which `blobModules` rejected (`The preview can't import svelte/internal/init-operations`). Added `'svelte/internal/init-operations'` to `svelte-runtime.ts`, `mdsvex.svelte.ts`, and `demo-runner.ts`.
- **Preview still showed the old template:** Adding `editor.live_preview: true` in `src/lib/cms/config.yml` switched Sveltia from the fallback template to the Live Preview iframe.

## Links

- [Sveltia CMS Live Preview API](https://sveltiacms.app/docs/api/live-preview)

## Next

- Wire `site.ts` to live-update from `sveltia-cms:entry` when editing the `site` singleton.
