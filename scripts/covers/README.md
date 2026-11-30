# Making covers

The covers are made with Krea 2 Turbo in SwarmUI, on your own PC. You describe a scene, make a few drafts, and choose one. **Krea only makes the drafts.** Everything after that is ordinary code that never redraws the picture.

## Make a cover

1. **Open SwarmUI.** In WSL, the commands reach it through Windows' `curl.exe`, so there's nothing to set up.
2. **Describe the scene.** Add the post to `covers:` in [covers.yaml](covers.yaml), by its folder name (the post's folder has to exist):

   ```yaml
   2026-12-05-my-new-post:
     top: A SHORT TITLE
     bottom: IN TWO LINES
     scene: >-
       The machine is a … with five connected stations, read from left to right. First, …
       Third, one single glowing {detail} key … Fifth, …
   ```

3. **Make drafts.** Any part of the folder name works if it only matches one cover:

   ```sh
   pnpm covers draft my-new-post             # seeds 1001 to 1004
   pnpm covers draft my-new-post --from 1005 # four more
   ```

   The first one takes about 100 seconds while Krea loads, then about 18 seconds each. Add `--keep` if Krea is still loaded from the last drafts, so it isn't loaded again.

4. **Compare them.** Open `.covers/<post>/magenta-lime/sheet.jpg`. Under each draft is its card at its real size, in colour and in grey. Check:
   - **Every letter** of the titles, and that both lines are level and face the front. Small parts over a letter are fine if it's still easy to read.
   - **The card:** both titles fit, and you can tell what the machine does.
   - **The grey card:** the titles are still the clearest thing on it.
   - **The colours:** lime on one object only, magenta only on the light, and neither on the titles.

   Open your favourite at full size too. The sheet is too small to show every mistake.

5. **Use one:**

   ```sh
   pnpm covers use my-new-post 1003
   ```

   This writes `cover.avif`, `cover-neon.webp` and `cover-detail.webp` next to the post. Changed your mind? Run it again with another seed. Commit all three files together.

6. **Write the alt text:** `cover:` in the post's frontmatter, in both languages. The build fails without it.
7. **Look at it on the site:** run `pnpm dev` and try a few colour themes.

### Several posts at once

Put the posts in a text file, one per line, and use `--file` instead of a name:

```sh
pnpm covers draft --file .covers/retry.txt --seeds 2 --from 6001
```

- **Each line** is a folder name, or any part of it that only matches one cover. Anything after the name is ignored, so a list with seeds works too. `#` starts a comment. A wrong name stops it before it makes any images.
- **Every post gets one draft first,** then a second, and so on.
- **You can stop it with `Ctrl+C`.** Run the same command again to carry on: finished drafts are skipped. SwarmUI may still finish the image it was making, but that one isn't saved as a draft. Its sheets are only updated when you run the command again.
- **If memory goes over the limit,** it cancels the image, frees the memory and tries again, up to three times in all. If that doesn't work, or there isn't enough room to try again, it stops and keeps the finished drafts.
- **Use new seeds** (like 6001) when a post already has drafts, or they'll be skipped.

The model stays loaded at the end. `pnpm covers free` unloads it and gives Windows its memory back. Don't run it while SwarmUI is making an image.

`pnpm covers list` shows the covers in `covers.yaml`. Drafts stay in `.covers/`, which git ignores. **If you change a scene or the style, use new seeds (`--from 6001`):** seeds that already have a draft are skipped. Don't delete the drafts you've used, because `use` needs them to make the covers again.

## How it works

```text
covers.yaml ──config.ts──▶ prompt ──swarm.ts──▶ draft (PNG, magenta and lime)
                                                  │
                                              masks.ts (no AI)
                                                  │
              ┌───────────────────────────────────┼──────────────────────┐
              ▼                                   ▼                      ▼
   cover.avif (default theme)            cover-neon.webp        cover-detail.webp
              └────────────── ThemedCover.svelte + global.css ───────────┘
```

| File                                                              | What it does                                                                                        |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [covers.yaml](covers.yaml)                                        | The settings, the shared style, the colours and every scene. **Usually the only file you'll edit.** |
| [config.ts](config.ts)                                            | Reads it, and joins the style and a scene into one prompt.                                          |
| [swarm.ts](swarm.ts)                                              | Asks SwarmUI for images, and cancels one if memory goes over the limit.                             |
| [masks.ts](masks.ts)                                              | Finds the two colours, makes the masks, and paints the cover in the default theme's colours.        |
| [covers.ts](covers.ts)                                            | The commands: `list`, `draft`, `free` and `use`.                                                    |
| [ThemedCover.svelte](../../src/lib/components/ThemedCover.svelte) | Puts the theme's colours over a cover on the site (styles in `global.css`, under `.themed-cover`).  |

### The prompt

It's always the same five parts, in this order: `before`, the post's `scene`, `machine`, `titles` and `background`. **The scene is the only part that changes for each post.** These lessons took the most tests to learn:

- **Show how the idea works:** 5 or 6 connected parts, not one symbol.
- **Say the colour where the object first appears** ("one single glowing {detail} key"). Krea puts it on the wrong things if it only comes later.
- **Say what you want, not what you don't.** At CFG 1, a negative prompt does nothing.
- **Use 3 short labels at most.** Krea often gets small text wrong.
- **The titles are described as separate from the isometric scene.** Words like "standing on the floor" or "part of the scene" tilt them or put them behind the machine.

### The seed

The seed picks the starting noise. **Keeping the same seed, prompt, size and settings should give you the same image**, or one very close to it. Changing the size gives you a different one, so drafts are made at the final size.

### Why nothing is upscaled

The site never shows a cover wider than 1600 px. Drafts are 1600 × 912 (Krea needs multiples of 16), and `use` trims 6 rows from the top and bottom to make 1600 × 900. Nothing is resized. Refining would let Krea redraw the picture, which can change letters and objects, and upscaling models add details of their own.

If you ever need a bigger copy, sharp's Lanczos resize (`sharp(file).resize(3200)`) always gives the same result and doesn't invent anything. It can't add real detail either. Real-ESRGAN is sharper and keeps the layout, but it does invent fine detail, so check small text.

### The masks

Krea's magenta and lime only say **where** the light is. For each pixel, `masks.ts` works out its hue and chroma (how strong its colour is) in [OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch):

- **In the colour's hue range, and strong enough?** It goes in that mask. The edges fade smoothly.
- **The right hue, but too weak for the mask?** It turns grey, so no magenta is left behind. The mask leaves these out because recolouring would make a dim floor glow.
- **Anything else?** It isn't changed. Grey, black and the ivory titles have almost no chroma.

`cover.avif` is painted with the same formula as the browser's [`mix-blend-mode: color`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mix-blend-mode), so on its own it's a finished cover in the default theme. Link previews and the CMS use it, and so does the site if a mask doesn't load. The same draft and settings always give the same files (with the same version of sharp).

`use` also says how much of the image each mask covers. Something between 3 and 10 % is normal for the neon. The detail is usually under 1 %. **If the detail is 0.0 %, it wasn't found:** check its colour in the draft. If you need to adjust a mask, change `hue` or `chroma` under `colours:` in `covers.yaml` a little at a time, then run `use` again. Check the image as well as the numbers.

**If the default theme's dark `--brand` or `--code-type` changes** in `tokens.css`, change `theme:` in `covers.yaml` as well, then run `use` again for every cover. Keep the drafts you've used, because `use` needs them.

## If something goes wrong

| Message                       | What to do                                                                                                                                                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SwarmUI didn't answer`       | Open SwarmUI and wait until it's ready. If it uses another address, set it first: `SWARM_URL=http://localhost:7802 pnpm covers draft …`                                                                                                                                  |
| `SwarmUI doesn't have …`      | The model was moved or renamed. Fix `model:` in `covers.yaml`.                                                                                                                                                                                                           |
| `Not enough room under 52 GB` | Close some apps (Brave tabs add up quickly) and try again. Krea adds about 22 GB of committed memory, and it's released when it unloads. It doesn't grow with every image.                                                                                               |
| `Cancelled: memory reached …` | The same, but during an image, and it was still too much after three tries. The finished drafts are safe, and running the command again makes the missing ones. `--keep` skips the check before the first image, but not this one. Don't raise the limit to get past it. |
| A misspelt or tilted title    | Try more seeds with `--from`. A shorter title is easier for Krea to spell.                                                                                                                                                                                               |

On Windows without WSL, or on Linux or macOS, the commands use the normal `curl` and **don't check memory**. The Windows memory check only works from WSL.

All the tests behind these choices are in [design/cover-generation.md](../../design/cover-generation.md).
