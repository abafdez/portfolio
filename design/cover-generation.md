# Cover images from our own GPU

Rewritten 2026-11-29: **SwarmUI on Windows** replaces the first plan (ComfyUI in WSL, 2026-11-26, in the git history). Goal: covers in the house style, made on Alfonso's own machine, from the text of each post.

## Steps

1. **Models and LoRAs:** find the ones that make good covers. ← now
2. **Preset:** save the winner as a SwarmUI preset that a script can use.
3. **Skill:** read a post and write the prompt for that preset, plus whatever else the cover needs (title words, alt text in both languages).
4. **API run:** Alfonso starts SwarmUI, and a script runs the preset for every missing cover. 24 published posts have none on 2026-11-29. Homelab posts need covers too, so the scripts must handle `content/homelab/`.
5. **Other machines:** a plan only, nothing built.

## What a cover must be

- **The original covers** (57, corrected on 2026-11-30: this used to say "one isometric 3D object", and that mistake led to the toy style in rounds 1 to 5): most of the ones looked at again (12) are **neon infographics** that show how something works, with connected steps, interface panels, icons, arrows and short labels. Only two of the 12 are clearly isometric scenes. They use dark navy with cyan, orange and magenta. Most have a big, bold, condensed title above and below, and a small white subtitle.
- **What new covers need (Alfonso, 2026-11-30):** as much information as the originals, and nothing cartoonish. Isometric is fine. They should have a style of their own.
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

### Round 6, new styles (2026-11-30)

**Alfonso dropped the toy style from rounds 1 to 5** (too cartoonish, with too little information), so its 24 covers are no longer candidates. Alfonso also said unclear licences shouldn't rule out models or LoRAs while we're experimenting.

Each cover is now planned as a diagram of its post with a few short labels, and the scene stays the same in every style. Round 6 made 50 images with seed 1001. The exact prompts are in [cover-styles.json](cover-styles.json).

- **Five styles without LoRAs (15 images at 1344 × 768):** neon infographic, isometric tech, dark blueprint, poster, and "half drawn, half built". **The prompt adds the information, not a LoRA.** All five are dense and none looks like a toy. Titles are correct, but small labels sometimes aren't. The glob poster repeats its own art at the sides.
- **Claude's pick: "half drawn, half built".** Phosphor-green blueprint lines on the left turn into a real machine lit in amber on the right, and the title changes with them. It matches the site's blueprint grid and green theme. **Alfonso hasn't chosen yet.** Isometric tech is second.
- **Ostris' style reference LoRA (9 images; 1 or 2 original covers as references, strength 1.0, `enablereferencelatents: index_timestep_zero`):** works in SwarmUI without custom nodes, but the images are worse than the plain prompts. It copies words from the references ("FORM VALIDATTION", "CARDS TO PAGE"), garbles titles and takes about twice as long. Lower strengths and references without text weren't tested.
- **Other LoRAs (20 images, glob and least privilege; no loading warnings):** Neon Wireframe 0.4 gives the drawing brighter lines. CircuitCraft 0.5 adds the most detail and a circuit board floor, but more label mistakes. Detail Slider +1 makes the machines crisper, and its labels are clearer. Golden Blueprint 0.6 loses some of the green-to-amber contrast. At 1.0, it's finer but fainter in the blueprint style. Geometric Engraving 0.8 makes good technical drawings, but one title became a serif font.
- **Final size (6 images at 2048 × 1152, "half drawn, half built"):**
  - **Neon Wireframe 0.4 + Detail Slider +0.5 (Claude's pick):** straight, clear titles that fit the square crop, and strong contrast at 192 px.
  - **CircuitCraft 0.3 + Detail Slider +0.5:** more realistic machines, but some titles tilt, "FOR WORKFLOWS" touches the crop's edges, and glob has two orange files instead of one.
- **To fix:** small labels can be wrong, repeated or on the wrong part (Neon Wireframe puts "DEPLOY" on the write machine). Measurement lines repeat labels or contain made-up text. The minigames aren't very accurate. The square crop cuts the outer parts of the diagrams. Next, try fewer labels, ask for measurement lines without text, and keep the main parts in the middle half. If labels still aren't reliable, leave them blank and add them with a script.
- **Not tested:** other seeds, more posts with the final settings, Neon Circuit Diagram and Techno Trash (not found in the LoRA folder), Qwen, Z-Image and MOSS.
- **Speed and memory:** at 1344 × 768, usually 13 to 35 s (50 to 96 s with a reference, up to 163 s when the model loads). At final size, 38 to 66 s, and 129 s for the first. Some images were slower than in earlier rounds, with about 2 GB of free RAM throughout. Committed memory peaked at 49.5 of 55.9 GB, below the 52 GB limit.

### Round 7, isometric hardware with solid titles (2026-11-30)

**Alfonso's feedback on round 6:** "half drawn, half built" would be lazy on every cover, so keep it for special posts. Use one style everywhere: round 6's isometric tech look, with the calmer background of "half drawn, half built". **The titles matter most:** they should stay part of the scene, but not share the machines' neon colours.

Round 7 used no LoRAs, seed 1001 and 1344 × 768. It tested glob, UTF-8, light theme and minigames. The exact prompts for the final 24 images are under `round7` in [cover-styles.json](cover-styles.json).

- **Title wording (5 test images before the final 24):** "large letters standing on the floor" tilted the title and put it behind the machine. "Large solid 3D letters that belong to the scene" made it huge, also behind the machine. **What worked:** one line "at the top", one "at the bottom", both "in front of everything else", and made of a solid material that doesn't glow. Some lines still follow the machine's angle or touch it.
- **Palettes (6 × 4 posts = 24 images; all title lines look correct).** Each was also checked as a small card in colour and in grey. A title that still stands out in grey doesn't depend on its colour.
  - **Ivory + teal, with an orange key part:** one of the two clearest in grey, and the calmest. **Claude's pick.**
  - **White + phosphor green:** just as clear, and it matches the site's theme. The machines are the darkest.
  - **Lime + violet:** the strongest colour contrast, but it makes the machines look more like plastic.
  - **Yellow + steel:** strong in colour, weaker in grey.
  - **Vermilion + silver:** good in colour, but almost the same grey as the machine, so it's out.
  - **Ice + copper:** lovely machines, but the glass letters let the machine show through, so it's out.
- **To fix:** there's less information than in round 6, because each scene is now one compact machine with few labels. The key colour doesn't always reach the right part (in ivory + teal, glob's orange covers several cards). Small labels are hard to read. Glob's gauge doesn't point far to the right, and the minigames are still simple.
- **Not tested:** other seeds, the final size, or LoRAs with this style.

### Round 8, ivory, teal neon and one green detail (2026-11-30)

**Alfonso chose ivory + teal from round 7**, with visible teal neon and phosphor green, instead of orange, for the detail that catches the eye. Round 8 made 20 images without LoRAs, using round 7's four posts. The exact prompts are under `round8` in [cover-styles.json](cover-styles.json).

- **First version (8 images, seeds 1001 and 2002):** naming where the neon goes (edge strips, cable cores, glass edges) makes the teal clearly visible. Round 7 had asked for "small, dim" lights. Each machine is now a sequence of 5 or 6 parts, so there's much more information and the background stays empty. But calling something "the key part" and setting its colour later doesn't work: the green landed on the wrong parts, and some titles turned greenish.
- **Second version (8 images, same seeds):** **describe the green on the object itself, where the scene first mentions it, and nowhere else.** It's on the right idea in 7 of 8 images (Glob shows a block of cards instead of one; Light Theme's display is teal with seed 1001). "Warm ivory white, like piano keys" under "neutral white studio light" fixed the titles. The games are easy to recognise. Plain "phosphor green" looks too much like the teal.
- **Final size (4 images at 2048 × 1152):** "bright yellowish phosphor green, the colour of fresh lime" is clearly different from the teal, but closer to lime yellow than the site's green. Glob has one green card, UTF-8 a green key and Light Theme a green display. Minigames' ball stayed white.
- **To fix:** titles tilt with the machine in 3 of the 4 final images, though they were straighter in most of the small ones. A different size gives a different image, even with the same seed, so a good small draft doesn't carry over. The square crop cuts off the "I" in UTF-8's "IS", and the titles in Light Theme and Minigames touch its edges. Glob repeats its labels, and its gauge still doesn't point far right. The machines are still wide rows, though the prompt asks for a compact group.
- **Next idea: choose a small draft, then enlarge that same image** (SwarmUI's refiner/upscale, or image to image with low creativity). This should keep the layout, so we can make several cheap drafts (about 13 s each) and only enlarge the best. Not tested.
- **Memory:** the small runs peaked at 51.3 and 51.5 GB. At final size, the script cancelled the second image at 52.4 GB, so **the cancel works**. Clearing memory before each of the other three kept them at 50.2 to 50.4 GB, but each took 106 to 116 s. That's fine for a few images, not for a batch.

### Round 9, the final size, front-facing titles and colours for the masks (2026-11-30)

**Alfonso's decisions:** no AI upscaling or refining (both changed the text and swapped objects, and upscaling needs another model). Titles always face the front, and small overlaps are fine. The scripts live in the repo, so Alfonso can make covers without Claude: **`pnpm covers`** ([guide](../scripts/covers/README.md)). The current prompts are in [covers.yaml](../scripts/covers/covers.yaml).

- **Size:** 1600 × 912, trimmed to 1600 × 900. The site never shows a cover wider than 1600 px, so nothing is upscaled. The first image took 98 s and the others 17 to 26 s. Memory peaked at 48.2 GB.
- **Titles:** "not part of the isometric perspective… like the title on a film poster" kept them level and facing the front in all 20 images (12 colour tests and 8 drafts). One was misspelt ("THEMEE"), and two of the eight drafts had titles too big for the card.
- **Colours for the masks** (12 images: 4 pairs × 3 posts, seed 1001; the hues of pixels with chroma over 0.06):
  - **Magenta + lime wins:** 310° to 340° and 100° to 120°, and no other 10° step reached 1%. The glass stays colourless.
  - Teal + lime: extra blue in one image (21% of its coloured pixels) and greenish glass.
  - Blue + lime: separate, but the light is dark.
  - Magenta + cyan: the hues vary too much from one image to the next (the magenta goes from 310°, past 0°, to 20°).
  - The ivory titles kept almost the same colour with all four pairs (chroma 0.014 to 0.020).
- **Covers for the two new posts:** four drafts each with brighter neon. Claude picked seed 1003 for both, because the machines are compact and fit the card. **Alfonso can change them** with `pnpm covers use`.

### Round 10, the final titles (2026-11-30)

Alfonso preferred the thicker 3D titles of round 8's Light Theme to round 9's flat ones. **This is the final title style.** Four wordings, 46 drafts:

- "Large, heavy, sculpted… chunky… very wide strokes" (6): straight and 3D, but too wide for the card and greyish.
- "Tall, narrow, bold condensed… shallow, even depth" (9): the right letters, but all three with seed 3001 tilted, and several were too wide.
- "The whole left quarter and the whole right quarter of the image are empty" (19): fits the card much more often, but the machine often covered the top title. Some had a missing title, odd spacing or a tilt.
- **Final (12): the top line close to the top edge, with a clear gap above the machine. 10 of 12 straight.** The tilted ones are Clearer Titles with seeds 5003 and 5004.

Covers in use: theme article 5002, Clearer Titles 5001. Memory peaked at 50 GB.

**Glow (Alfonso):** a faint 6 s loop (opacity 0 to 0.2), and a brighter light on hover or card focus (0.6; it was 1, and Alfonso found it too bright). The hover light is a separate layer that fades in over 500 ms and out over 900 ms. The first version used one layer, and jumped to 0.55 to 0.8 depending on where the loop was. With reduced motion there's no loop, but hover still lights it. Every theme now downloads the neon mask. **WCAG 2.2.2:** whether it covers a fade this faint is a judgement call. A pause button is the safe option.

### Round 11, drafts for every post (2026-11-30)

All 84 posts now have a scene in `covers.yaml`. A background run made 174 drafts in 58 minutes: seeds 5002 and 5001 for every post, and 5005 for six. Nothing failed, and memory peaked at 49.9 GB. **No current cover was replaced.** Claude looked at seeds 5002 and 5001 on small sheets, not at full size: 60 posts have a suggested draft (`.covers/picks.txt`) and 24 need another try (`.covers/retry.txt`). 5001 was straight more often than 5002. The usual problems were tilted titles and long lines cut off on the card. Four drafts have spelling mistakes: "SYTNAX" (both Shiki drafts), "YAMAL" (site settings, 5002) and "ACCORDIION" (accordion, 5001).

**These notes mention `.covers/`, where the drafts, `state.json` and `retry.txt` used to be.** On 2026-11-30, everything worth keeping moved to `content/` (see `scripts/covers/README.md`), and drafts became temporary.

### Round 12, base machines and alt text (2026-11-30)

**Base machines (Alfonso: more generic prompts, to add a title and some changes).** Seed 7001, one image of each of the five bases. Two had an object and a change: a padlock with a key on the display, and a folder with a magnifying glass. Both came out right. Four bases worked. Two of the five images had a title that was tilted or too wide. The first `hub` had its stations **around** a tower, and lost its neon and cables. With its five stations in a row, both new images had them, and the chain link and the squares on its displays were right. The plain one's rack covered part of the top title. Memory peaked at 51.0 GB.

**Alt text from Krea's text encoder** (`qwen3vl_4b.safetensors`, ComfyUI's `TextGenerateV2`, no sampling), on six covers in use:

- **Only the image:** vague ("multiple interconnected modules").
- **The image and the scene, both languages at once (kept):** names the parts. It sometimes repeats the scene instead of checking the picture ("dark layouts" on blank screens), and makes small mistakes in Spanish ("un palanca").
- **The Spanish in a second request, with a word list:** worse ("funil", "cartas" for file cards). An example in the English prompt ("A sorting machine with…") was copied into all six answers.

It added about 10 GB of committed memory (peak 39.6 GB, starting from 29), and gave it back when freed. The first answer took about 43 s, and the next ones about 4 s.

### Round 13, fitting the card (2026-11-30 and 2026-12-01)

**The problem:** a card shows the middle 900 px, and in 94 of 113 drafts of the hardest posts, a title didn't fit. 13 of 78 finished covers had a title past the edge, 12 of them by 16 px or less (`blueprint-background` by 97). The prompt only mentioned the empty sides at word 499 of 581. Titles were measured by their ivory colour, and everything else was judged by eye, mostly on small previews. All images were 1600 x 912.

- **Square drafts with added sides:** Alfonso doesn't want them.
- **Krea's `complexity` slider:** these sliders are LoRAs in Krea's API. They aren't among the LoRAs on Krea's Hugging Face page. The Zoom Slider LoRA wasn't tested: its author says [their prompting guide](https://civitai.com/articles/32410/controlling-zoom-with-words-alone) works much better.
- **Describing the space first** (from that guide): "isolated" and "distant" made everything tiny. "Poster" was straight and centred, but too small.
- **V67 Negative Space LoRA:** at 0.2 and 0.4 it tilted the poster prompt's titles, and didn't make the current prompt fit. At 0.8, tested only with "isolated", everything was tiny and one image had no machine. **Alfonso: the style is too different.**
- **A poster column half the image wide:** 5 of 8 fit and all were straight, but it looked flatter. "Fills the height" made it wider or moved it to the right. A longer realistic text that said the titles stand on the floor: 0 of 24 fit, with tilted and misspelled titles and missing machines. More machine detail made it a little wider.
- **The same style with the empty sides first ("space first"):** 0 of 4.
- **A layout picture as the init image, with the current prompt unchanged:** 16 of 16 fit. Creativity 0.875 (1 step skipped) keeps the style. 0.75 gives simpler machines. At 0.625, the letters are blurry and the block shows.
- **Bars or title text, at 0.875** (9 posts, seeds 7501 to 7503): with bars, 27 of 27 titles had at least 15 px to spare. With the text, 25 did, one had 2 px and one was 11 px past the edge. Titles looked straight and spelled right in both. The neon went past the edge in 4 and 3 images, all with seed 7503. **Bars it is:** they're simpler and need no font.
- **A narrower block** (9 posts, seeds 7503 and 7601; 660, 528 and 429 px): the neon went past the edge in 4, 4 and 5 images, and its median width was 781, 793 and 794 px. **Kept at 660.** Seed 7601 had none past the edge. With both tests together, the bars at 660 px fit 36 of 36 titles.

**Built:** `layout.ts`, on by default. Its pictures are within 3 of 255 of the test ones. Two real drafts were made from the picker page, and one with `--no-layout`.

**Memory:** the 201 test images that day peaked at 47.0 GB (limit 67.9). None was cancelled for memory. The pagefile's peak since Windows started was 3.8 GB.

## Covers that follow the site's theme (built on 2026-11-30)

**What was built** (the trial below came first; the Devlog is `2026-11-30-covers-that-follow-the-theme`):

- **`cover.avif` is the finished cover in Phosphor's colours**, not a grey base, so it's also the fallback, the link preview and the CMS image. Phosphor doesn't need the colour layers or the detail mask. It loads the neon mask for the glow. The trade-off: where a mask is partly transparent, a little green shows through. It's visible in the faintest reflections in Rosé Pine and Gruvbox.
- **Masks:** 16 to 21 KB a pair (34 to 36 KB in the trial). Chroma ranges that were too wide cut the leftover purple from 4.5–5.2% to 0.14–0.15%, but made the floor glow. Now `masks.ts` uses the narrower ranges and turns faint traces grey instead, which leaves 0.14–0.16% without the glow.
- **Checked in Chromium (dev):** theme changes, dark colours in light mode, blocked masks, print, forced colours, reduced motion, the glow stopping, the demo, 320 px and no JavaScript, with no console errors. **Not checked:** Firefox, Safari, the card-to-page animation, Lighthouse, or `/blog` with many themed cards.

**The trial, before it was built:**

**Alfonso's colours after round 8:** phosphor green for the light strips and cables, and teal for the detail that catches the eye (the other way round from round 8). Alfonso also asked whether the accents could match the site's themes, without generating more images.

**They can, and it also makes that swap on the round 8 covers.** Krea's colours only need to show where the accents are. CSS sets the final colours:

1. **Split each cover once** (sharp, per pixel, in OKLCH) into a **base** with the accents turned grey (same luma, 0.2126/0.7152/0.0722), a **neon mask** and a **detail mask**. The edges of each range are soft (smoothstep). The trial used:
   - Neon: hue 170 to 235 (15° soft edges), chroma fading in from 0.012 to 0.045.
   - Detail: hue 104 to 128 (6° soft edges), chroma fading in from 0.07 to 0.13.
2. **Put two coloured layers over the base:** `mask-image` is the mask's alpha channel, and `mix-blend-mode: color` keeps the base's light and shadow. The wrapper needs `isolation: isolate`.
3. **Use the theme's tokens:** `--brand` for the neon and `--code-type` for the detail. In Phosphor they're the green and teal Alfonso asked for. The covers are always dark, so use the tokens' dark values in light mode too (`data-theme="dark"` on the wrapper may be enough, since `tokens.css` and the themes set the tokens again on `[data-theme]`; not tested on the site).

**Trial:** Light Theme and Glob from round 8, in Chromium, with the dark values of all seven themes. It was a separate test page, not the site. Every theme's colours were clear, and the titles kept their ivory colour. At 1600 × 900, the original AVIF was 66 to 68 KB. The base (63 to 64 KB) and masks (34 to 36 KB together, 800 × 450 WebP) were 97 to 100 KB in total, about 50% more. The detail mask is only 1 to 2 KB. The neon mask could probably be smaller.

**To watch for:**

- **The masks follow colour, not objects.** Glob's teal glass becomes part of the neon, so whole blocks change colour. Small green details outside the detail range (circuit boards, small lights, edges) keep their own colour. Colours that are further apart and used nowhere else would make cleaner masks, like a green screen. **The generated colours don't have to be the final ones.**
- **Some theme pairs are close:** Gruvbox's orange and yellow, and Tokyo Night's blue and cyan. Rosé Pine's neon is muted. A pair of cover tokens per theme could fix that.
- **Upscaling and refining can change the colours**, so make the masks from the final image.
- **Fixed colours where CSS can't reach:** link previews (`og:image`) and the CMS need a finished Phosphor version. Use the same image if a mask is missing or can't load; a grey base on its own would look wrong.
- **Check on the site:** many blended cards on `/blog` (speed), the card-to-page animation, theme transitions, printing, and Firefox and Safari.
- **The older 57 covers** use many colours, so leave them as they are.

**Not worth it:** `filter: hue-rotate()` changes every colour, titles included, and can't change the two accents separately. Making a finished copy per theme needs no blending, but means seven copies of every cover at every size.

## Memory: what we know and what to study

**Update (2026-11-30, evening): the fixed 52 GB limit is gone.** It was about 4 GB below Windows' maximum. The script now reads that maximum and stays 4 GB below it, so it follows the pagefile (about 52 GB with a 24 GB pagefile, and about 68 GB with 40 GB). Where the notes below say 52 GB, they mean the old limit.

- **Why:** in a batch that started at 28.5 GB, the first image after loading Krea peaked at 51.2 to 51.6 GB. The next was cancelled at 52.4 to 52.7, and tried again after reloading Krea. That happened with almost every image: about 121 s each instead of 20. The 22 GB estimate was too low: Krea needs about **24.3 GB** from the second image on, so the check now allows 25.
- **Trying again:** once per job. Then it stops, and keeps the finished drafts.
- **The pagefile:** it held 3.7 GB at most since Windows started that morning, with all of that day's runs. Most committed memory is promised, not used. Alfonso is setting it to a fixed 40 GB on E: (a SATA SSD). **Checked on 2026-12-01:** after 201 test images, its peak since Windows started was 3.8 GB, so the bigger pagefile mostly raises the limit.
- **Tested without Krea,** with stand-ins for SwarmUI and the memory readings: not enough room at the start, going over twice, a 40 GB pagefile, and a reading that fails before or during an image.

Measured earlier on 2026-11-30 with `mem.csv`, one line a second:

- **Memory doesn't build up with each image.** Loading Krea adds about 20 to 22 GB of committed memory, then it levels off. Round 6's first 15 images (no LoRA) peaked at 46.2 to 47.4 GB. In round 7, the 24 final images stayed at around 50 GB, with no climb from start to end.
- **The starting point changes.** It was 25.8, 29.5, 29.7 and 32.5 GB in four runs, each just after clearing SwarmUI's memory. The last one reached 54.1 GB and stopped. Closing some Brave pages took Brave from 6.1 to 2.0 GB and the starting point to 26.7 GB. SwarmUI's Python process keeps about 4.8 GB after clearing (3 GB when first checked). We haven't explained the whole increase or ruled out a small leak between runs.
- **Why it's kept:** reloading from D: (a hard drive) takes 100 to 170 s. SwarmUI clears VRAM after 10 idle minutes and RAM after 60 (`ClearVRAMAfterMinutes`, `ClearSystemRAMAfterMinutes`). One of ComfyUI's checks tries to leave about 2 GB of RAM available. The checks we read look at RAM, not at Windows' committed memory.
- **Pagefile:** it stayed at 24 GB even at 54.1 GB committed, so don't count on it growing in time.
- **The test script:** records memory use by app before each run. It won't start if the starting point plus 22 GB is over 52 GB (skipped with `--keep`, when Krea is already loaded). It checks every second and cancels the image over 52 GB. The cancel worked in round 8, at 52.4 GB. The final script needs the same checks.

To study later, one at a time, comparing time, VRAM and the added committed memory:

1. **`--disable-pinned-memory`** in the backend's ExtraArgs. ComfyUI can pin up to 13 GB of RAM, which may explain much of the gap between 12.4 GB of files and 20 to 22 GB. VRAM reserved on Windows may explain part of it too. Neither has been measured.
2. **A bigger pagefile** (24 to 32 GB on E:): raises Windows' limit from 55.9 to about 64 GB, but adds no RAM.
3. **Krea and its text encoder on an SSD:** reloading would be much faster, so freeing memory more often would cost less. It won't lower the peak.
4. **Restarting the backend** between sessions, to see if the extra memory left in Python goes away.

Freeing memory after every image isn't worth it: each one would need a slow reload, and the peak would be the same.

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
