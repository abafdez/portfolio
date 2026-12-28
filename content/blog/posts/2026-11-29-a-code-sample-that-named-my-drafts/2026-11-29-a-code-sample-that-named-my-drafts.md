---
title: A code sample that named my drafts
draft: true
date: 2026-11-29
tags: [vite, testing, privacy]
description: My build leaves drafts out, but one published post listed their folder names. A Vite plugin was editing the code sample that explained it.
---

Drafts on this site sit next to the published posts, with `draft: true` at the top. A build must leave them out: no page, no text, no images. While adding a new section, I tested that with a throwaway draft. Its text was nowhere in the build. Its folder name was, inside a post I had already published.

## How drafts are left out

Vite's `import.meta.glob` finds files by name, so it can't check what's in their frontmatter. My globs end with a marker, and a small Vite plugin replaces it during a build:

```ts
// What I write
import.meta.glob(['/content/blog/posts/*/*.md', '!/:drafts:']);

// What Vite sees in a build, with one draft
import.meta.glob(['/content/blog/posts/*/*.md', '!/content/blog/posts/my-draft/**']);
```

Vite then resolves the glob, and the draft's folder name is gone from the final code.

## Where it went wrong

The plugin's `transform` hook runs on **every module**, and it replaced the marker wherever it found it:

```ts
transform(code) {
	if (build && code.includes(marker)) return { code: excludeDrafts(code, folders), map: null };
}
```

Here, posts are modules too: [mdsvex](https://mdsvex.pngwn.at) compiles each one to a Svelte component. One published post explains these globs, so its code sample contains the marker. The plugin replaced that one as well. In a sample there's no glob for Vite to resolve, so the folder names stayed there as text for anyone to read.

## The fix

The hook's second argument is the module's id, which is usually its path. The plugin now skips markdown, including imports that end in a query such as `?raw`:

```ts
export const isMarkdown = (id: string) => /\.md(\?|$)/.test(id);

transform(code, id) {
	if (isMarkdown(id)) return;
	// …
}
```

A unit test covers both kinds of id, and also checks that code files are still changed.

## Search the output

The plugin's tests all passed, because each replacement was correct. The mistake was where it ran, and only the finished build showed that. This check is simple enough to use on any build that has to leave something out:

1. Add a draft with a word that appears nowhere else, in both its text and its folder name.
2. Build the site.
3. Search the whole output, JavaScript files included: `grep -rlia "that-word" build`.

Search for the folder name as well as the text. If I had only searched for the text, I would have missed this.

> [!warning]
> This only checks the built site. If the repo is public, the draft can be read there as soon as it's pushed.
