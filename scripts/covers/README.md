# Making covers

The covers are made with Krea 2 Turbo in SwarmUI, on your own PC. You describe a scene, make a few drafts, and choose one. **Krea only makes the drafts.** Everything after that is ordinary code that never redraws the picture.

## Quick start

1. **Open SwarmUI** on Windows and wait until it's ready. The page and the commands both need it to make drafts or suggest alt text.
2. Then use either of these:
   - **The page:** run `pnpm dev`, leave it running, and open <http://localhost:5173/covergen>.
   - **Only the terminal:** run `pnpm covers draft <post>`. It doesn't need `pnpm dev`.

## The picker page

Run `pnpm dev` and open **<http://localhost:5173/covergen>**. It only exists in dev, and no build has it. You can do everything there except write a new post:

- **Find what's left:** filter by **Cover to make**, **Drafts to choose from**, **Picture to review**, **Alt text to review**, **Made with an older style** or **No scene**. "Cover to make" shows the posts on the list, and the ones that have no `cover.yaml`.
- **Choose a cover:** see each draft as the site will show it, in any theme, with its real card in colour and grey, next to the current cover. **Use this cover** asks for the alt text (**Write it for me** suggests it in both languages), then saves everything together. It takes the post off the list and **deletes its other drafts**. The first time you open a draft, its preview takes about a second.
- **Review:** a new cover starts with no review marks. Check **Picture reviewed**, then use **Review the alt text** to check or change its alt text in every language. Saving it marks it as reviewed. **Remove its mark** undoes that.
- **Reject and delete** removes a draft for good. **Make a new cover** puts a post on the list with its scene, and clicking it again takes it off. Its cover doesn't change until you choose another.
- **Edit the titles and scene.** Saving them puts the post on the list, even if it already has a cover. With a **base machine** you only need the two titles. Add a bright object and some changes if you like, or choose **Edit the whole scene** to write your own from it. Drafts made before the change say so.
- **Make drafts** for the open post, or for all the posts you check. For the whole list, filter by **Cover to make**, then use **Check all**. Choose how many drafts, the seeds and the steps. **Next free ones** carries on from each post's highest seed, rejected drafts included. The page runs the same `pnpm covers draft` command, and shows it so you can copy it.
- **How it was made,** under the current cover, shows its prompt, settings and credits.
- **Keys:** `←` `→` drafts, `J` `K` posts, `U` use, `X` reject and delete, `R` on or off the list, `A` review the alt text. They don't work while you're typing.

In dev, the site's menu has **Admin**, which opens the CMS (**Content**) and this page (**Covers**).

**Stop** cancels the image and keeps the finished drafts. Only one job can run at a time, here or in a terminal. Stopping `pnpm dev` with `Ctrl+C` should stop a job started from the page too.

The rest of this guide uses the terminal. Everything works the same way in both.

## Where everything is

Blog posts are in `content/blog/posts/` and homelab posts in `content/homelab/`. Covers work the same way in both, and **Section** in the picker shows one or the other. A post's name can only be used once. **A homelab cover's scene, titles, prompt and alt text are public as soon as you push them,** so they follow the same rules as its post: see [content/homelab/README.md](../../content/homelab/README.md).

Everything worth keeping is in `content/`, so **commit it all together**. None of these files needs a backup of its own once you've committed and pushed it.

| File                                                        | What it's for                                                                                                                                                                                                                                      |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [content/covers.yaml](../../content/covers.yaml)            | The posts waiting for a cover, or for a better one: their scenes and, optionally, a `reason`. Choosing a cover takes its post off this list. Comments you add are lost when it's saved, so use `reason`.                                           |
| `<post>/cover.yaml`                                         | How the cover was made: its titles and scene, the **exact prompt**, the seed and settings, the credits (model, link, licence, file and hash, and SwarmUI's version), and the two review marks.                                                     |
| `<post>/cover-original.webp`                                | The chosen draft in magenta and lime, as a lossless WebP: every pixel is the same as in the PNG. `remake` uses it to make the cover again without Krea. It's about 0.9 MB. Git keeps every version, so don't replace covers more than you need to. |
| `<post>/cover.avif`, `cover-neon.webp`, `cover-detail.webp` | What the site shows. The alt text is still `cover:` in the post.                                                                                                                                                                                   |
| `node_modules/.cache/covergen/`                             | Temporary drafts. **You can delete this folder at any time when no drafts are being made,** but you'll lose any drafts you haven't chosen.                                                                                                         |

**`cover.yaml`, the list and the originals are never published on the site,** but anyone can see them in the public repo. Covers from before Krea have no `cover.yaml`. The details come from what SwarmUI wrote in the PNG, not from today's settings. `use` refuses a draft made with another model or a LoRA until `credits:` can describe it.

## Make a cover

1. **Open SwarmUI.** In WSL, the commands reach it through Windows' `curl.exe`, so there's nothing to set up.
2. **Add the post** to [content/covers.yaml](../../content/covers.yaml), by its folder name (the post's folder has to exist). The quickest way is a **base machine**, which only needs two titles:

   ```yaml
   2026-12-05-my-new-post:
     top: A SHORT TITLE
     bottom: IN TWO LINES
     base: workbench
     object: padlock # optional: a cube, unless you say
     changes: The wide display shows a simple drawing of a key. # optional
   ```

   The bases are `production line`, `workbench`, `control desk`, `archive` and `hub`. Read them under `bases:` in [covers.yaml](covers.yaml), where you can change them or add your own. Each needs exactly one `{detail} {object}`. **Changes are added to the end of the base, so use them to say more about a part.** To replace or remove a part, write a whole scene. If you change a base, the new text is used for every post with that base, but only for new drafts.

   For a machine that explains the post's own idea, write the whole scene instead:

   ```yaml
   2026-12-05-my-new-post:
     top: A SHORT TITLE
     bottom: IN TWO LINES
     scene: >-
       The machine is a … with five connected stations, read from left to right. First, …
       Third, one single glowing {detail} key … Fifth, …
   ```

3. **Make drafts.** Any part of the folder name works if it only matches one post:

   ```sh
   pnpm covers draft my-new-post             # seeds 1001 to 1004
   pnpm covers draft my-new-post --from 1005 # four more
   ```

   The first one takes about 100 seconds while Krea loads, then about 18 seconds each. Add `--keep` if Krea is still loaded from the last drafts, so it isn't loaded again.

4. **Compare them.** Open `node_modules/.cache/covergen/<post>/magenta-lime/sheet.jpg`. Under each draft is its card at its real size, in colour and in grey. Check:
   - **Every letter** of the titles, and that both lines are level and face the front. Small parts over a letter are fine if it's still easy to read.
   - **The card:** both titles fit, and you can tell what the machine does.
   - **The grey card:** the titles are still the clearest thing on it.
   - **The colours:** lime on one object only, magenta only on the light, and neither on the titles.

   Open your favourite at full size too. The sheet is too small to show every mistake.

5. **Use one:**

   ```sh
   pnpm covers use my-new-post 1003
   ```

   This writes the cover, its masks, the original and `cover.yaml`, takes the post off the list and **deletes its drafts**. Commit everything together. Changed your mind later? Make new drafts. The old cover stays until you use another.

6. **Write the alt text:** `cover:` in the post's frontmatter, in both languages. The build fails without it. For a suggestion (it isn't saved anywhere):

   ```sh
   pnpm covers alt my-new-post      # its cover
   pnpm covers alt my-new-post 1003 # or a draft
   ```

   **Check it against the picture and fix the Spanish.** It's a small model: it can name parts that aren't there, and make grammar mistakes.

7. **Look at it on the site:** run `pnpm dev` and try a few colour themes. Then mark the picture and the alt text as reviewed, in the page or under `reviewed:` in `cover.yaml`.

### Several posts at once

Name them all, or use `--waiting` for every post in `content/covers.yaml`:

```sh
pnpm covers list
pnpm covers draft --waiting --seeds 2 --from next --free
```

- **A wrong name or a scene with a problem** stops it before it makes any images.
- **Every post gets one draft first,** then a second, and so on.
- **You can stop it with `Ctrl+C`.** It cancels the image in SwarmUI, updates the sheets and keeps the finished drafts. Press it again to end it at once. To carry on, run the same command again: finished drafts are skipped (but not with `--from next`, which always makes new ones).
- **If memory goes over the limit,** it cancels the image, frees the memory and tries again, **once per job**. If it happens again, or there isn't enough room to try again, it stops and keeps the finished drafts. Trying again for every image would mean loading Krea every time: about 2 minutes an image instead of 20 seconds.
- **Use new seeds** when a post already has drafts, or they'll be skipped. `--from next` does it for you, for each post.

Other options: `--no-layout` (see [The layout](#the-layout)), `--steps 8`, and `--free` to unload the model at the end. Without `--free` it stays loaded. `pnpm covers free` unloads it and gives Windows its memory back. Don't run it while SwarmUI is making an image.

**If you change a scene or the style, use new seeds (`--from next`):** seeds that already have a draft are skipped. `pnpm covers list` shows the list, with each reason.

## How it works

```text
covers.yaml + scene ──config.ts──▶ prompt ──swarm.ts──▶ draft (PNG, magenta and lime)
                                                  │
                                              masks.ts (no AI)
                                                  │
              ┌───────────────────────────────────┼──────────────────────┐
              ▼                                   ▼                      ▼
   cover.avif (default theme)            cover-neon.webp        cover-detail.webp
              └────────────── ThemedCover.svelte + global.css ───────────┘
```

| File                                                              | What it does                                                                                                                            |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [covers.yaml](covers.yaml)                                        | The settings, the model's credits, the shared style, the colours and the base machines.                                                 |
| [scene.ts](scene.ts)                                              | Builds a scene from its own text or a base, and checks it. The page uses it too.                                                        |
| [layout.ts](layout.ts)                                            | Makes the rough picture each draft starts from.                                                                                         |
| [alt.ts](alt.ts)                                                  | What to ask for the alt text, and how to read the answer.                                                                               |
| [config.ts](config.ts)                                            | Reads it, and joins the style and a scene into one prompt.                                                                              |
| [swarm.ts](swarm.ts)                                              | Asks SwarmUI for images, and cancels one if memory goes over the limit.                                                                 |
| [masks.ts](masks.ts)                                              | Finds the two colours, makes the masks, and paints the cover in the default theme's colours.                                            |
| [library.ts](library.ts)                                          | Every file in the table above, and the lock. The commands and the picker share it.                                                      |
| [src/lib/covergen/](../../src/lib/covergen/)                      | The picker page: `plugin.ts` (serves it in dev and checks each request), `server.ts` (what it can do) and `Covergen.svelte` (the page). |
| [covers.ts](covers.ts)                                            | The commands: `list`, `draft`, `free`, `use`, `remake` and `alt`.                                                                       |
| [ThemedCover.svelte](../../src/lib/components/ThemedCover.svelte) | Puts the theme's colours over a cover on the site (styles in `global.css`, under `.themed-cover`).                                      |

### The prompt

It's always the same five parts, in this order: `before`, the post's scene (its own, or its base with the object and changes), `machine`, `titles` and `background`. **The scene is the only part that changes for each post.** These lessons took the most tests to learn:

- **Show how the idea works:** 5 or 6 connected parts, not one symbol.
- **Say the colour where the object first appears** ("one single glowing {detail} key"). Krea puts it on the wrong things if it only comes later.
- **Say what you want, not what you don't.** At CFG 1, a negative prompt does nothing.
- **Use 3 short labels at most.** Krea often gets small text wrong.
- **The titles are described as separate from the isometric scene.** Words like "standing on the floor" or "part of the scene" tilt them or put them behind the machine.

### The alt text

Krea only makes images, but the text encoder that reads its prompts, Qwen3-VL 4B, is a language model that can also see. `pnpm covers alt` sends it the draft and its scene through SwarmUI's ComfyUI (the `TextGenerateV2` node), and asks for one sentence in each language. [alt.ts](alt.ts) adds the titles itself, so they always match the scene. **They might not match a misspelt draft.** There's nothing to download, and nothing leaves your PC. The same draft and scene should get the same answer.

The encoder adds about 11 GB of committed memory and takes about 45 seconds to load. After that, each answer takes about 4 seconds. The memory limit applies here too. It stays loaded until you run `pnpm covers free`, choose **Free the memory** or make drafts without `--keep`.

### The memory limit

**The limit is 4 GB below the most memory Windows can promise to apps: your RAM plus the pagefile.** Close to that point, any app can fail. The script reads it every time, so the limit changes when the pagefile does:

| Pagefile | Windows can promise | The script's limit |
| -------- | ------------------- | ------------------ |
| 24 GB    | about 56 GB         | about 52 GB        |
| 40 GB    | about 72 GB         | about 68 GB        |

Krea adds about 23 GB for the first image after it loads, and about **24.3 GB** from the second one on. It's released when Krea unloads, and it doesn't grow with every image. The first check allows 25 GB, so a job that can't fit won't start. These numbers are under `memory:` in [covers.yaml](covers.yaml). **If you need more room, close some apps or make the pagefile bigger, but keep the margin.** The pagefile isn't RAM: if the PC gets slow, close some apps. To see how much of it is in use, run this in PowerShell:

```powershell
Get-CimInstance Win32_PageFileUsage | Select-Object Name, AllocatedBaseSize, CurrentUsage, PeakUsage
```

The sizes are in MB, and `PeakUsage` is the most it has held since Windows started.

### The layout

A card only shows the middle 900 px of a cover, and words alone didn't keep the sides empty. So each draft starts from a rough picture made by [layout.ts](layout.ts): dark sides, **a blurred bar where each title goes**, and a block for the machine. SwarmUI adds a lot of noise to it and skips the first of the 8 steps, and Krea draws the cover over it. **The picture guides where things go, and the prompt decides what they are and how they look.** The size and shape of the cover don't change, and nothing is added to it afterwards.

- **It's on by default.** To turn it off, use `--no-layout` or uncheck **Start from the layout** in the picker. Drafts made with it say "from the layout".
- **In the tests** (9 posts, 4 seeds), all 36 titles fit with at least 15 px to spare. Four machines went past the card's edge, all with the same seed, so still check each card and reject the ones that don't fit. A narrower block didn't help.
- **The settings** are under `layout:` in [covers.yaml](covers.yaml). Skipping more steps (a lower `creativity`) follows the picture more closely, but makes the machines simpler, and then the letters blurry. Each draft keeps the settings it used, and `use` copies them to `cover.yaml`. It refuses a draft if its `creativity` doesn't match its PNG. The shapes themselves are in `layout.ts`, so to make an old layout again after changing them, use the old version of that file from Git.
- **Drafts you already have are skipped, even if they didn't use the layout.** Use `--from next` to make new ones with it.

### The seed

The seed picks the starting noise. **Keeping the same seed, prompt, size, layout and settings should give you the same image**, or one very close to it. Changing the size gives you a different one, so drafts are made at the final size.

### Why nothing is upscaled

The site never shows a cover wider than 1600 px. Drafts are 1600 × 912 (Krea needs multiples of 16), and `use` trims 6 rows from the top and bottom to make 1600 × 900. Nothing is resized. Refining would let Krea redraw the picture, which can change letters and objects, and upscaling models add details of their own.

If you ever need a bigger copy, sharp's Lanczos resize (`sharp(file).resize(3200)`) always gives the same result and doesn't invent anything. It can't add real detail either. Real-ESRGAN is sharper and keeps the layout, but it does invent fine detail, so check small text.

### The masks

Krea's magenta and lime only say **where** the light is. For each pixel, `masks.ts` works out its hue and chroma (how strong its colour is) in [OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch):

- **In the colour's hue range, and strong enough?** It goes in that mask. The edges fade smoothly.
- **The right hue, but too weak for the mask?** It turns grey, so no magenta is left behind. The mask leaves these out because recolouring would make a dim floor glow.
- **Anything else?** It isn't changed. Grey, black and the ivory titles have almost no chroma.

`cover.avif` is painted with the same formula as the browser's [`mix-blend-mode: color`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mix-blend-mode), so on its own it's a finished cover in the default theme. Link previews and the CMS use it, and so does the site if a mask doesn't load. The same draft and settings always give the same files (with the same version of sharp).

`use` also says how much of the image each mask covers. Something between 3 and 10 % is normal for the neon. The detail is usually under 1 %. **If the detail is 0.0 %, it wasn't found:** check its colour in the draft. If you need to adjust a mask, change `hue` or `chroma` under `colours:` in `covers.yaml` a little at a time, then run `pnpm covers remake <post>`. It uses the original, so it doesn't need Krea or the drafts. Check the image as well as the numbers.

**If the default theme's dark `--brand` or `--code-type` changes** in `tokens.css`, change `theme:` in `covers.yaml` as well, then run `pnpm covers remake` to make every cover again from its original. The pictures stay the same, so they keep their review marks.

## If something goes wrong

| Message                         | What to do                                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SwarmUI didn't answer`         | Open SwarmUI and wait until it's ready. If it uses another address, set it first: `SWARM_URL=http://localhost:7802 pnpm covers draft …`                                                                                                                                                                                      |
| `SwarmUI doesn't have …`        | The model was moved or renamed. Fix `model:` in `covers.yaml`.                                                                                                                                                                                                                                                               |
| `Drafts are already being made` | Another terminal or the picker page is making them. Wait, or stop that one first.                                                                                                                                                                                                                                            |
| `Not enough room`               | Close some apps (Brave tabs add up quickly), or restart SwarmUI, until Windows is below the number it gives. See [The memory limit](#the-memory-limit).                                                                                                                                                                      |
| `Cancelled: memory reached …`   | It went over the limit while making an image, twice in the same job. The finished drafts are safe, and running the command again makes the missing ones (but not with `--from next`, which makes new ones). `--keep` skips the check before the first image, but not this one. Don't make the margin smaller to get past it. |
| `Couldn't read Windows' memory` | Nothing would be checking the memory, so it stops, and cancels the image if there's one. Try again.                                                                                                                                                                                                                          |
| A misspelt or tilted title      | Try more seeds with `--from`. A shorter title is easier for Krea to spell.                                                                                                                                                                                                                                                   |

On Windows without WSL, or on Linux or macOS, the commands use the normal `curl` and **don't check memory**. The Windows memory check only works from WSL.

All the tests behind these choices are in [design/cover-generation.md](../../design/cover-generation.md).
