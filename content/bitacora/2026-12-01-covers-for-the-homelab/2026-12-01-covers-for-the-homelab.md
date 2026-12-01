---
title: Covers for the homelab section
date: 2026-12-01
phase: 13
tags: [tooling, content, git]
---

## What we did

- **The cover tools now work with homelab posts too.** The picker can show just the blog or the homelab section, and `pnpm covers` finds a post in either folder.
- I brought the homelab section and the cover tools together on one branch.
- The scenes only show generic machines. The repo is public, so a cover's scene and prompt have to follow the same privacy rules as its post.

## What I learned

- **A merge without conflicts can still have a bug.** The homelab section was built before covers could follow the theme. Its page was missing one line, so its covers wouldn't have changed colour or glowed. Git only compares text. It can't tell that a newer page needs the same change.
- Comparing two pages that should be almost the same is a quick way to find a missing line.
- To check that a file isn't on the site, look for its contents too, not just its name. A build can rename files.

## Problems & fixes

- Both branches had fixed the same leak in the drafts plugin, so they had a conflict. I kept the version with its own tests.
- I tried it with a real cover in two builds: one with the post still a draft, and one with it published, only on my computer. The original wasn't in either of them.

## Links

- [Git: how merging works](https://git-scm.com/docs/git-merge)

## Next

- Make and choose the homelab covers.
