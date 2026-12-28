---
name: blog-article
description: Write or revise a long-form blog article for the portfolio in content/blog/posts/, as a draft with its Spanish translation. Use when Alfonso asks for a blog post, article or write-up of a topic (not a dev-log entry: that's bitacora-entry), or to turn a Bitácora entry into an article.
---

# Blog article

An article explains **one topic** to a reader who wasn't there: what the problem is, how it works, what to watch out for. A Bitácora entry is a log of what we did; an article can draw on several entries but stands on its own.

## Before writing

1. Read `content/blog/posts/README.md` (the publishing guide: images, links, videos, the checklist) and the frontmatter of the two newest posts. **Copy their fields exactly**; don't invent new ones (unknown fields can fail the build).
2. Check the topic isn't taken: `ls content/blog/posts/` and `.claude/drafts-to-publish.md`.
3. Collect the material: the related Bitácora entries in `content/bitacora/`, the code in the repo, the docs they link to.
4. Agree with Alfonso before writing the body: **the title, who it's for, the one thing the reader should leave with, and the outline** (headings only). If he says "just write it", pick them and state them at the top of the reply.

## Writing

- Folder and file: `content/blog/posts/YYYY-MM-DD-<slug>/YYYY-MM-DD-<slug>.md` (today's date; the folder and file names must match or the build fails). `draft: true` in the frontmatter.
- First person, Alfonso's voice, plain English. Short paragraphs; headings a reader can scan. Code from the real repo, trimmed to what the point needs.
- Only claims the code, the entries or the docs back. Link the docs. If something is a guess, check it or ask.
- **No `TODO`s for Alfonso** (he decided against them, 2026-11-08). If a part needs his input (an opinion, a screenshot only he can take), ask in the reply.
- Markdown rules (the build enforces them): HTML tags in prose only inside backticks; images `![alt](./file.png)` next to the post, alt required, ~1600 px wide, no personal data in screenshots; a figure is an image with a `"Caption"` alone in its paragraph; videos are ` ```video ` blocks; callouts are `> [!note]` and the other GitHub types.
- **Linking to another draft:** a published post can't link to a draft (the build fails). Note pairs that must go up together.

## Spanish

Next to the English file, write `<slug>.es.md` with only `title`, `description` (if the English has one), `cover` (alt text, if there's a cover) and `reviewed: false`. Spain's Spanish (tú, ordenador), decimal comma, phrase around gendered words for Alfonso. Code stays as it is.

## Finishing

1. Add the draft to `.claude/drafts-to-publish.md`: slug, one line on the topic, cover or not, drafts it links to.
2. Run `pnpm test` and open the draft in `pnpm dev` (drafts only exist in dev) to check it renders: headings, images, code, callouts, both languages.
3. Explain in prose what the article covers and anything Alfonso should check, then commit locally on a branch made from local `main`. Publishing (removing `draft: true`) is Alfonso's call.
