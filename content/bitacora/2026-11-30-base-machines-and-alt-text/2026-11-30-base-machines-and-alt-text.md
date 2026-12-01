---
title: Base machines, and alt text from the image model
date: 2026-11-30
phase: 13
tags: [tooling, ai, accessibility]
---

## What we did

- **Five base machines** in `covers.yaml`. A cover now only needs its two titles and a base. I can also choose its bright object and describe some changes, or turn the base into a scene of its own.
- **"Write it for me"** suggests a cover's alt text in English and Spanish, and so does `pnpm covers alt <post>`. Krea's text encoder writes it, on my own PC. Nothing is saved until I've checked it.
- **The glow is softer** when you point at a cover: 0.6 instead of 1.
- The guide now starts with how to run everything. The page needs `pnpm dev`, the terminal commands don't, and SwarmUI has to be open to make drafts or suggest alt text.

## What I learned

- Krea only makes images. But its prompts are read by Qwen3-VL 4B, a language model that can also see, and ComfyUI has a node that writes text with it. I didn't have to download anything.
- A small vision model gives much better descriptions when it also gets the scene. It can also repeat parts of the scene that aren't in the picture, so someone has to check.
- If the code already knows something, the code should write it. It adds the titles, so the model can't misspell them.
- Code for the browser can't import a file that reads from disk, so the scene code now has its own file, `scene.ts`.

## Problems & fixes

- An example in the prompt ("A sorting machine with…") was copied into all six answers, so I removed it.
- Translating to Spanish in a second request made it worse. Now one request asks for both languages. The Spanish still has mistakes, like "un palanca".
- The first `hub` base had its stations around a tower, and lost its neon and cables. Both came back with the stations in a row.

## Links

- [ComfyUI](https://github.com/Comfy-Org/ComfyUI)
- [Qwen3-VL](https://github.com/QwenLM/Qwen3-VL)
- [W3C: alt text decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/)

## Next

- Choose the rest of the covers, and improve the shortest alt texts.
