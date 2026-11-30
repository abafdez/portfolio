# Cover images from our own GPU

Rewritten 2026-11-29: **SwarmUI on Windows** replaces the first plan (ComfyUI in WSL, 2026-11-26, in the git history). Goal: covers in the house style, made on Alfonso's own machine, from the text of each post.

## Steps

1. **Models and LoRAs:** find the ones that make good covers. ← now
2. **Preset:** save the winner as a SwarmUI preset that a script can use.
3. **Skill:** read a post and write the prompt for that preset, plus whatever else the cover needs (title words, alt text in both languages).
4. **API run:** Alfonso starts SwarmUI, and a script runs the preset for every missing cover. 24 published posts have none on 2026-11-29. Homelab posts need covers too, so the scripts must handle `content/homelab/`.
5. **Other machines:** a plan only, nothing built.

## What a cover must be

- **The house style** (the 57 published covers): dark navy background; **one isometric 3D object or scene in the middle** that explains the post; glowing cyan, orange and magenta; small UI panels, icons and connecting lines around it. Most have a big title above and below (cyan on top, orange underneath) and a small white subtitle.
- **The small text is a weak point:** many labels inside the old pictures are filler. New covers should have few or none.
- **The shape:** most are square art on a blurred or plain 16:9 background. New ones can be 16:9 from the start, with **everything important inside the middle square**, because cards crop to it.
- **The site's rules:** `cover.avif` (quality 70 or more) in the post's folder, 16:9, at least 1600 × 900, with `cover:` alt text in both languages.

## The machine

RTX 3080 Ti with 12 GB of VRAM (about 2–3 GB was already in use when we checked before testing) and 32 GB of RAM. SwarmUI 0.9.8.4 runs its own ComfyUI, with no custom nodes.

## Models

Licences read on Hugging Face on 2026-11-29. Read them again before downloading anything. This is our reading, not legal advice.

| Model                     | Installed | Licence                           | Can we publish its covers?                                                                                                    | Notes                                                                                                  |
| ------------------------- | --------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Krea 2 Turbo** (12B)    | yes       | Krea 2 Community                  | **Yes.** You own the outputs. Commercial use is allowed under $1M a year. It asks for content filtering; manual review counts | **First choice.** SwarmUI's docs (September 2026) call it the champion. The most LoRAs. 8 steps, CFG 1 |
| **Z-Image Turbo** (6B)    | yes       | Apache 2.0                        | **Yes**                                                                                                                       | Fast, so good for comparison. 8 steps, CFG 1                                                           |
| **MOSS-Image SFT** (5B)   | no        | Apache 2.0                        | **Yes**                                                                                                                       | Can place things with JSON boxes. The int8 file is 5 GB, plus a 9B text encoder. About 20 steps        |
| Qwen-Image 2.1 Turbo (7B) | yes       | Qwen Research                     | **No.** It defines non-commercial as "for research or evaluation purposes only", so a portfolio is a poor fit                 | Only for private comparison, unless Qwen gives permission                                              |
| Qwen-Image-2512 (20B)     | no        | Apache 2.0                        | **Yes**                                                                                                                       | The Qwen we could publish with. SwarmUI's docs say fp8 needs over 30 GB of RAM just to load            |
| Flux.1 dev                | yes       | Non-commercial                    | Avoid it                                                                                                                      | SwarmUI calls it outdated                                                                              |
| SDXL, SD3.5 Large         | yes       | OpenRAIL++-M, Stability Community | Not checked                                                                                                                   | Older models, no reason to test them                                                                   |

Krea also has an acceptable use policy, which we haven't read yet, and asks for AI disclosure where the law requires it.

## LoRAs to test (Krea 2)

A LoRA is a small add-on that pushes a model towards a style or subject. It only works with the kind of model it was made for: a Krea LoRA won't work on Qwen. For Civitai LoRAs we check `allowCommercialUse`, which must include `Image` (the author allows selling the images). We only use `.safetensors` files.

| Order | LoRA                                                                                                   | Why                                                                                                                                                    | Terms                                                            | Start with                                    |
| ----- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | --------------------------------------------- |
| 0     | **None**                                                                                               | Krea may already do the style. A LoRA has to beat this                                                                                                 |                                                                  |                                               |
| 1     | [Isometric Diorama](https://civitai.com/models/2786400) (218 MB)                                       | **Best match:** one isometric object, dark background, coloured light                                                                                  | Images allowed, no credit needed                                 | 1.0 (the author's), `isometric_diorama` first |
| 2     | [Typnosis](https://civitai.com/models/2840653) (436 MB)                                                | 3D titles. At high strength it changes the whole picture                                                                                               | Images allowed, no credit needed                                 | 0.4                                           |
| 3     | [Detail Slider](https://civitai.com/models/2729908) (11 MB)                                            | Adds or removes detail. Less may mean less filler                                                                                                      | Images allowed, no credit needed                                 | Both directions, small steps                  |
| 4     | [Isometric skeuomorphic 3D](https://huggingface.co/linoyts/krea2-isometric-3d-lora)                    | Clean, rounded objects. The samples are on white, so our prompt must bring back the dark. Its file is in diffusers format: check that SwarmUI loads it | Card says Apache 2.0; Krea's terms still apply to the base model | 0.6                                           |
| 5     | [Octane Render](https://civitai.com/models/1883576) (218 MB)                                           | Glossy materials and light. It leans towards portraits                                                                                                 | Images allowed, **credit required**                              | 0.4                                           |
| 6     | [Icy blue isometric linework](https://huggingface.co/ilkerzgi/krea-2-icy-blue-isometric-linework-lora) | A different idea: a flat, technical drawing                                                                                                            | Krea 2 Community                                                 | 0.6, use its trigger phrase                   |

For number 6, use the `-comfy.safetensors` file.

**Looked at and left out:** CyberStructure Isometric (megacities), Cyberpunk Realism (characters), Neon Requiem (pastel creatures), Purple Graphics (grainy portraits), Amber Techno (the sample is a character), and Frosted Glass and Neon Retrowave Poster (wrong look). 3D Render Style (Goofy Ai) doesn't list `Image` on Civitai. Krea's official Neon Drip is a textured abstract paint style, despite the name.

**Our own LoRA** could match the style best, but only as a later idea. The old covers came from another AI service, so first check that its terms allow training on them.

## How we test

- **Three posts:** one about something visual, one abstract and one homelab post.
- **Keep everything else the same:** prompts, seeds, size (16:9) and steps. Change one thing at a time, and use the same two seeds each time.
- **Round 1:** no LoRA, Krea against Z-Image (MOSS too if we download it). Qwen 2.1 can join for comparison only; its images are never published.
- **Round 2:** the round 1 winner. If it's Krea, try each LoRA alone at two or three strengths. If it isn't, look for LoRAs for that model.
- **Round 3:** combine at most two LoRAs, only if both helped on their own. Then compare titles drawn by the model with titles we add in the site's font, which are always spelt correctly and can also be in Spanish.
- **Score each image on:** matching the old covers, showing the post's idea, working as a square crop and as a small card, and correct text. Also note the time and VRAM.

### Round 1, Krea 2 Turbo without LoRAs (2026-11-30)

Six images: `minigames-on-a-404-page`, `a-glob-is-a-list-you-ship` and `a-zfs-pool-for-a-family-nas`, with seeds 1001 and 2002. Settings: 8 steps, CFG 1, `aspectratio` 16:9, `sidelength` 1024, no titles. WSL was open, with the Windows pagefile and WSL's swap on E:. Z-Image hasn't been tested.

- **Time:** 158 s for the first image, then 11–15 s each. The first one read about 11.8 GB from D:, a hard drive, mostly at around 100 MB/s.
- **Memory:** VRAM peaked at about 11.7 of 12 GB (everything on the GPU, not only SwarmUI). Windows' free RAM fell from 16.5 to 1.9 GB and was still about 2 GB after the last image. Committed memory peaked at 44.6 of 55.9 GB. WSL used none of its swap.
- **Disk writes:** the pagefile went from 111 to 418 MB. All drive activity during the six runs, other apps included: about 290 MB written to E: and 60 MB to C: (C: was writing about 22 MB every 28 s while idle).
- **Style:** dark navy, isometric, cyan and orange, and no obvious filler text. Plainer and darker than the old covers, with less glow and fewer panels and connecting lines.
- **Ideas:** the arcade cabinet is the clearest. The parcel shows "too many files", but not the long stream or the single orange card (seed 1001 has several). The server has three disks, but the shared pool is barely there.
- **Cards:** everything fits in the square crop, but the parcel and especially the server are too small. Next prompts: ask for a subject that fills most of the frame's height, and brighter light.
- **Size:** SwarmUI's 16:9 at this side length is 1344 × 768. That's under the 1600 × 900 minimum and not exactly 16:9, so final covers need a larger size and a small crop. Not tested yet.

### Round 1b, Krea 2 Turbo with new prompts (2026-11-30)

Same posts, seeds and settings as round 1, still without LoRAs. Only the prompts changed (written with the `krea2-prompt-suite` skill).

- **Better in all six:** the subject is large and bright and the idea is clear, even on small cards. All have three blank panels and no visible text. The single orange card, the stream of files, the snake and the shared pool all appear.
- **Still wrong:** both arcade cabinets are cut off at the top. The square crop cuts some side panels. The scale's needle doesn't point far to the right. The drives have more than one tube each, and with seed 2002 the shield is in the tank, not in front of it.
- **The style varies:** the arcade is a soft 3D render, but the parcel and the tank look more like flat vector drawings with thin outlines. This is the main thing to fix, first with the prompt, then with LoRAs.
- **Speed and memory:** 12–18 s each with the model already loaded. VRAM peaked at 11.7 GB, committed memory at 45 GB, and free RAM dropped to 1.6 GB. The pagefile only grew from 420 to 429 MB.

The shared prompt (`{value}` is the scene):

> A polished isometric 3D illustration for a technology article cover. {value} The camera looks down from a high three-quarter isometric angle. The subject is large and centred, fills about eighty percent of the frame height, and stays completely inside the middle square of the wide frame with a small margin above and below. Exactly three small floating glass panels hover close around the subject, two on the left and one on the right, joined to it by thin glowing cyan lines; each panel is a smooth, blank, unmarked sheet of translucent glass. The background is a deep navy blue with a soft blue glow behind the subject and a faint fine grid on the floor that fades into the dark edges. Bright cyan light from the left clearly outlines every shape, strong warm orange light from the right fills the front faces, and a few small magenta accents add contrast. The subject is brightly lit and stands out clearly from the background. Matte navy surfaces with smooth bevelled edges, glossy glowing parts and soft reflections on the floor. Every surface is plain and unmarked, and the scene contains only the described objects.

The scenes:

- **404 minigames:** One large, chunky retro arcade cabinet is the main subject. Its big screen faces the viewer and has a dark navy background. Across the top of the screen are three neat rows of glowing cyan and orange bricks, one round white ball is in the middle, and one wide flat orange paddle is at the bottom. At the foot of the cabinet, one friendly bright green toy snake made of rounded cubes curls across the floor in an S shape; its raised head has two round white eyes and faces one small glowing orange cube.
- **Glob:** One large open cardboard-style parcel in matte navy sits on the round metal tray of a chunky weighing scale. The scale has one round, blank dial with a single orange needle pointing far to the right. A long, curving stream of many identical glowing cyan file cards flows up out of the parcel and arcs over to the right. Exactly one card, at the top centre of the stream, is larger and bright solid orange; every other card is cyan.
- **ZFS pool:** One large transparent glass tank full of bright glowing cyan liquid is the main subject and takes up the lower half of the scene. Clear glass walls divide the tank into four neat compartments. Exactly three large, identical silver hard drives stand upright side by side in a row directly above the tank, and one thick glowing cyan tube runs from the bottom of each drive down into the tank, so all three feed the same pool. One small solid orange shield stands in front of the tank at its centre.

### Round 2, new shared prompt and Isometric Diorama (2026-11-30)

Same scenes, seeds and settings as round 1b. Three sets of six: the new shared prompt without a LoRA, then with Isometric Diorama at 0.6 and at 1.0. The LoRA sets also start the prompt with `isometric_diorama.`, so this compares the LoRA and its trigger together. The images' saved settings confirm the LoRA and its strength.

- **The new shared prompt fixed the mixed styles:** asking for a realistic render of rounded miniature models made all six look like soft 3D. But one image got blurry shapes at the sides (perhaps from the word "photographed"), one had only two panels, and two subjects were cut off.
- **1.0 is the best so far:** stronger glow, the most consistent colours (navy and orange objects), a longer stream of files, three panels in every image and the shield's clearest shape. 0.6 is in between, and one of its arcades has two balls.
- **Still wrong at 1.0:** the arcade with seed 2002 is still slightly cut off at the top. The square crop cuts some panels (arcade and ZFS, seed 2002). The scale's needle still doesn't point far right. The glob image with seed 2002 has a bright patch of cyan light at the left edge. The shield is over the tank, not in front of it.
- **Speed and memory:** 12–14 s without the LoRA. With it, 12–17 s, except the first image (27 s). That one also wrote about 1.4 GB to E: (all apps) and took the pagefile from under 0.5 GB to 1.85 GB, where it stayed. Over the 18 images, VRAM peaked at 11.8 GB, committed memory at 47.9 of 55.9 GB, and free RAM dropped to 3.2 GB.
- **The LoRA file:** use `krea/Isometric_Diorama_-_Krea2_v1-0`. Before its first use, its SHA-256 matched Civitai's (`5f199a6f…f348`). The file's metadata has changed since then, probably by SwarmUI, so the full hash no longer matches. The model data is the same: the SHA-256 of everything after the safetensors header still starts with `73da5ab10cc5e932`. **Check the model data, not the whole file.**

The shared prompt (`{trigger}` is `isometric_diorama. ` with the LoRA and empty without it):

> {trigger}A realistic isometric 3D render of chunky, rounded miniature models, like a photographed collectible toy set. {value} The camera looks down from a high three-quarter isometric angle. The subject is large and centred, fills about seventy percent of the frame height. Its whole outline, from top to bottom, is visible inside the middle square of the wide frame, with clear empty space above and below it. Exactly three small floating glass panels hover very close to the subject, inside the same middle square, two on the left and one on the right, joined to it by thin glowing cyan lines; each panel is a smooth, blank, unmarked sheet of translucent glass. The background is a deep navy blue with a soft blue glow behind the subject and a faint fine grid on the floor that fades into the dark edges. Large soft cyan light from the left wraps around every shape, strong warm orange light from the right fills the front faces, and a few small magenta accents add contrast. The subject is brightly lit and stands out clearly from the background. Thick solid shapes with wide rounded edges, matte painted plastic and frosted glass with visible fine surface texture, smooth shading, soft contact shadows and gentle reflections on the floor. Every surface is plain and unmarked, and the scene contains only the described objects.

### Round 2b, the other LoRAs (2026-11-30)

Each LoRA on its own, with round 2's shared prompt, scenes and settings, and seed 1001 only (18 images). The files match Civitai or Hugging Face, and the logs show no LoRA loading warnings. Icy Blue isn't installed, so it wasn't tested. Other installed LoRAs aren't for this project.

- **Detail Slider:** -3 makes flat, plain shapes. +3 adds contrast and glow, but the arcade is cut off and has blurry strips with hard edges at the sides. Smaller strengths, or using it with Diorama, weren't tested.
- **Octane Render** (trigger `Octane Render, `): 0.4 cuts off the arcade and moves the scale's dial onto the parcel. 0.8 is worse. It also requires credit, so we're dropping it.
- **Isometric skeuomorphic 3D** (`pytorch_lora_weights`): 0.6 is clean and well framed, and the shield is in front of the tank, but it's plainer and ZFS has only two panels. 1.0 adds white bars or patches. 0.6 is the backup.
- **Result at the time:** Isometric Diorama at 1.0, with no second style LoRA. Round 3 changed this for covers with titles.

**Titles:** the 404 post with "MINIGAMES" and "ON A 404 PAGE", seeds 1001 and 2002, with no LoRA, Diorama 1.0, Typnosis 0.4, Typnosis 0.8, and Diorama 1.0 + Typnosis 0.4 (10 images).

- **All 10 spell both lines correctly, even without a LoRA**, so Typnosis isn't needed for this title. On its own it makes the cabinet paler. With Diorama it changes little. Longer titles, code-like names and Spanish accents weren't tested.
- **Still wrong:** the top line often overlaps the cabinet. Seed 1001 always has two panels instead of three. With seed 2002, Diorama's title is slightly wider than the square crop.
- **For titles, the shared prompt changes in three places:** the subject "fills about half of the frame height"; "with the title lines directly above and below it" replaces "with clear empty space above and below it"; and this replaces the last sentence:

> Above the subject, one line of large, thick, rounded 3D letters in glowing cyan reads "MINIGAMES". Below the subject, one line of slightly smaller, thick, rounded 3D letters in glowing orange reads "ON A 404 PAGE". Both lines are straight, centred, fully visible and inside the middle square. These two lines are the only lettering; every other surface is plain and unmarked.

**Speed and memory:** 12–19 s per image. Committed memory peaked at 48.5 of 55.9 GB. The pagefile stayed at about 1.8 GB.

### Round 3, covers with titles (2026-11-30)

**Alfonso chose covers with 3D titles that are part of the scene.** The baseline is the one Alfonso picked: Typnosis 0.8, seed 2002. All 18 new images use the minigames post with round 2b's title prompt and settings, and seeds 1001 and 2002. Both title lines are spelled correctly in all of them.

- **Typnosis 0.8 + Detail Slider +1 (best so far):** keeps the look of the baseline, with richer colours, more contrast and crisper shapes. Both seeds have three panels, and the titles fit the square crop. The top line still overlaps the cabinet a little, and seed 1001 adds a magenta button to the cabinet's side.
- **Typnosis 0.8 + Detail Slider +2:** stronger contrast and glow, but darker, and both seeds lose the baseline's upright snake. **At -1:** flatter and duller.
- **Detail Slider +1 alone:** good colours, but seed 2002's title is too wide for the square crop.
- **Typnosis 0.8 + Isometric Diorama (0.5 and 1.0):** brings back the navy and orange arcade, but loses the look Alfonso picked. The title covers more of the cabinet, and 1.0 has only two panels.
- **A general realism LoRA** (alone at 0.6, and with Typnosis at 0.4 and 0.8): no clear improvement. It's paler on its own. It isn't suitable for this project, so it stays off the script's list.
- **Speed and memory:** usually 12–20 s. The first image took 101 s, and the first two settings with the 1.6 GB realism LoRA started with 30 and 37 s. Committed memory peaked at 49.8 of 55.9 GB, and the pagefile stayed at about 1.8 GB.
- **Not tested yet:** Typnosis + Detail Slider on other posts, longer titles or at the final size.

### Round 3b, the minigames cover with a new prompt (2026-11-30)

Typnosis 0.8 with Detail Slider at 0, +0.5 and +1, and seeds 1001, 2002, 3003 and 4004 (12 images). Same settings as round 3. Only the scene and title wording changed.

- **Fixed:** in all 12 images, the same upright, smiling snake appears, the cabinet's orange side is plain, and both title lines are spelled correctly.
- **New problem:** "ON A" is cyan instead of orange with seeds 1001, 2002 and 3003, at every strength. The likely cause is that the new title wording asks for "soft cyan and orange light".
- **Still wrong:** the top line covers too much of the cabinet, whose top shows above the letters. Seed 4004's title is cut by the square crop, and seed 2002's touches its edges. Only two images have three panels (seed 4004 at +0.5 and seed 3003 at +1). Seed 3003 at +0.5 and +1 and seed 2002 at +1 have a red button on the front, and some paddles have dots.
- **Detail Slider:** the strength changes little with this prompt; the seed matters more. +1 has slightly more contrast, but more stray details. **+0.5 is the best balance so far.**
- **Best image so far:** seed 1001 at +0.5. It fits the square crop and has a plain paddle and no extra button, but it has only two panels and the two-colour bottom line.
- **Speed and memory:** 13–18 s, except the first image (112 s). Committed memory peaked at 48.8 of 55.9 GB. The pagefile didn't grow.

The scene:

> One large, chunky retro arcade cabinet is the main subject. Its big screen faces the viewer and has a dark navy background. Across the top of the screen are three neat rows of glowing cyan and orange bricks, one round white ball is in the middle, and one wide flat orange paddle is at the bottom. The cabinet has a rounded one-piece body, pale blue at the front and orange on its smooth, plain side; its only buttons are in one row on the control panel below the screen. On the floor at the front left corner of the cabinet, one friendly bright green toy snake made of large rounded cubes sits with its neck standing straight up and its large cube-shaped head held high. Its head faces the viewer, with two big round white eyes with black pupils and a small happy smile. The rest of its body lies along the floor in front of the cabinet, and one small glowing orange cube sits on the floor beside it.

The title wording that replaces the last sentence of the shared prompt (the other two title changes are the same as in round 2b):

> Above the subject, one line of large, thick, rounded 3D letters in glowing cyan reads "MINIGAMES". Below the subject, one line of slightly smaller, thick, rounded 3D letters in glowing orange reads "ON A 404 PAGE". Both lines are straight, centred and inside the middle square, with a clear margin on each side. The top line stands just in front of the cabinet, and only the bottom edges of its middle letters overlap the top edge of the cabinet. The bottom line stands on the floor in front of the snake and the cube. Every letter is complete, in front of everything else and easy to read, and the letters cast soft cyan and orange light on the cabinet and the floor. These two lines are the only lettering; every other surface is plain and unmarked.

### Round 4, size and crispness (2026-11-30)

All with Typnosis 0.8 + Detail Slider +0.5, on the minigames post.

- **Title colours and panels (4 images at 1344 × 768):** saying the colour of each line fixed the two-colour title, and all four have two panels. Asking for titles "about forty percent of the frame width" made them wider, so that wording is gone.
- **Size (seed 1001, one image each):** 1920 × 1088 took 27 s with 8 steps and 40 s with 12, and 2048 × 1152 took 31.5 s with 8. The bigger images are clearly sharper. 12 steps didn't look sharper than 8. **Use 2048 × 1152 and 8 steps**, which is exactly 16:9 (`aspectratio` Custom, with `width` and `height`).
- **The painted square:** 1920 × 1088 with 8 steps came out as a square picture with blurry sides, but not with 12 steps. The shared prompt's "middle square" may be part of the cause. The batch used new wording, and none of its 24 covers has the square.

### Round 5, one cover per post (2026-11-30)

24 covers, one for each published post without one: seed 1001, 2048 × 1152, 8 steps, Typnosis 0.8 + Detail Slider +0.5. Titles and scenes are in [cover-scenes.json](cover-scenes.json). **These are candidates: Alfonso hasn't chosen any yet, and none is in a post's folder as its cover.**

- **Works:** the style is the same across very different scenes, most ideas are clear, and the titles look correctly spelled (checked on a small sheet, so check each cover at full size).
- **To fix:** the square crop cuts off about half of the titles. Several are tilted or curved, following the subject's angle. In a few scenes the details differ from the prompt.
- **Time:** about 33 s each. The slowest, the first after clearing the memory, took 172 s.
- **Memory:** the script stops after an image if committed memory goes over 52 GB, and it did so twice (53.0 and 52.9 GB). `POST /API/FreeBackendMemory` with `system_ram: true` brought it down from 47.9 to 29.0 GB. After that, 15 covers ran with a peak of 51.9 GB and at least 2.7 GB of free RAM. **Free the memory before each batch, and don't build the site or run a browser test at the same time.** If that isn't enough, use a smaller size or decide on a new limit with Alfonso. Don't just raise it.

The full prompt (`{value}` is the scene, `{top}` and `{bottom}` the title lines):

> A realistic isometric 3D render of chunky, rounded miniature models, like a collectible toy set. One continuous dark navy scene fills the whole wide image from edge to edge. {value} The camera looks down from a high three-quarter isometric angle. The subject is centred, sits slightly below the middle of the frame and fills a little under half of the frame height. Its whole outline, from top to bottom, is visible near the centre of the image, with the title lines directly above and below it. Exactly two small floating glass panels hover very close to the subject, one on the left and one on the right, joined to it by thin glowing cyan lines; each panel is a smooth, blank, unmarked sheet of translucent glass. The background is a deep navy blue with a soft blue glow behind the subject and a faint fine grid on the floor that fades into the dark edges. Large soft cyan light from the left wraps around every shape, strong warm orange light from the right fills the front faces, and a few small magenta accents add contrast. The subject is brightly lit and stands out clearly from the background. Thick solid shapes with wide rounded edges, matte painted plastic and frosted glass with visible fine surface texture, smooth shading, soft contact shadows and gentle reflections on the floor. Above the subject, one line of large, thick, rounded 3D letters in glowing cyan reads "{top}". Below the subject, one line of slightly smaller, thick, rounded 3D letters in glowing orange reads "{bottom}". Both lines are straight, centred, compact and the same width. They use small letters, and each line is no wider than the subject itself. Every letter of the top line is cyan, and every letter of the bottom line is orange. The top line floats just in front of the top edge of the subject, high enough that only the bottoms of its middle letters touch it and only dark background shows above and behind the rest of the letters. The bottom line stands on the floor in front of the scene. Every letter is complete, in front of everything else and easy to read. These two lines are the only lettering; every other surface is plain and unmarked.

## Writing the prompts

Use the `krea2-prompt-suite` skill ([source](https://github.com/AI-KSK/krea2-prompt-suite), commit `2b4a9da`, all files read on 2026-11-30). It has no licence, so it's a local copy that git ignores: don't commit it or copy its text into our own skill. Krea's [prompting guide](https://github.com/krea-ai/krea-2/blob/main/docs/prompting.md) is the official reference.

- **In SwarmUI, always use CFG 1 for Turbo, never the skill's CFG 0.** Both 0 in Krea's code and 1 in ComfyUI mean "no guidance". Krea computes `cond + g × (cond − uncond)` and ComfyUI `uncond + g × (cond − uncond)`, so 0 in ComfyUI would leave our prompt out of the result.
- **Describe what should be there:** say "blank, unmarked panels" instead of "no text". Negative prompts have no effect at CFG 1.
- **Fixing a prompt:** change only the parts that failed, and keep the seed and settings.

## What we know about SwarmUI's API

Checked in the docs and source code of the installed version:

- It's plain HTTP: `POST /API/GetNewSession`, then `POST /API/GenerateText2Image`. The reply has the image paths.
- **A request can name presets:** `"presets": ["name"]`. In the preset's prompt, `{value}` is replaced by the request's prompt. So the house style can live in the preset, and the skill only writes about the post.
- **The preset wins:** it's applied after the request's values. Don't put the seed or anything else that changes per post in the preset.
- **A wrong preset name doesn't fail.** SwarmUI logs a warning and makes the image without it. Unknown parameter names are skipped the same way. The script must check that the preset exists, and that the model and LoRAs do too.
- Presets belong to a SwarmUI user. Keep an exported copy of ours in the repo (`ExportUserPresets`), **only that preset**.
- The script uses a fixed list of models and LoRAs, never whatever happens to be installed.

### Reaching it from WSL

SwarmUI only listens on Windows' `localhost`. WSL is in NAT mode and has its own `localhost`, so **WSL can't reach it at the moment**, but Windows' `curl.exe`, started from WSL, can. Options for step 4:

1. **Call it through `curl.exe`:** works today and changes no settings. Good enough for step 1.
2. **WSL's mirrored networking** (`networkingMode=mirrored` in `.wslconfig`, then `wsl --shutdown`): both sides share `localhost`, so scripts can call it directly and SwarmUI stays private to the PC. **Recommended for step 4.** Not tested here, and restarting WSL stops everything running in it.
3. **Make SwarmUI listen on the network:** not for this. It has no login turned on, and this would open it to other devices. That belongs in step 5, with a login and firewall rules.

Also turn off `PortCanChange` in SwarmUI's server settings. While it's on, SwarmUI can quietly use another port when 7801 is busy. With it off, it stops with an error instead.

## Safety

- Only `.safetensors` or `.gguf` files, from the authors' or Comfy-Org's pages, or a Civitai page we've checked. Never `.ckpt`, `.pt` or `.pth`, which can run code.
- No new custom nodes or extensions unless we need one and have checked it.
- Alfonso looks at every cover before it's published.
