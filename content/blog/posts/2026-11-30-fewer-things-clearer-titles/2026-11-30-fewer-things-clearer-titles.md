---
title: 'Fewer things, clearer titles: finding a style for my covers'
draft: true
date: 2026-11-30
tags: [images, typography, color, accessibility]
description: My first AI covers looked like toys and said very little. How I went from five styles to one, with a calmer background, machines that explain the post, and titles you can read on a small card.
cover: A row of five small machine stations with glowing edges, sorting a pile of tiny parts into three simple shapes under a large magnifying lens, between the titles "Less noise" and "Clearer titles"
---

[My first day making covers on my own PC](./2026-11-30-blog-covers-from-my-own-gpu) ended with 24 covers that looked like one set. I looked at them again the next morning and dropped the style. They were too cartoonish, and they'd lost something my older covers had: **information**.

This is how I found a style I could use for every post. The biggest lesson was that a cover needs one thing to read first, and that should be the title.

## I was copying the wrong thing

To match my older covers, I'd been working from a short description: "one isometric 3D object in the middle". But when I looked at 12 of them side by side, that was wrong. **Only two were clearly isometric scenes.** Most were infographics, with connected steps, interface panels, icons and short labels. They showed _how something works_.

My prompts did the opposite. They asked for "chunky, rounded miniature models" like a "collectible toy set", with "plain and unmarked" surfaces and "only the described objects". The model did what I asked: it made toys, with nothing else in the scene.

I'd hoped a LoRA would bring the detail back, but detail LoRAs mostly add texture, like scratches and wood grain. They don't know what my post is about. **The information has to come from the prompt.** So now each cover starts as a small diagram. For a post about a glob that shipped too much, it's files, a funnel, a package that's too full, and a scale.

## Five styles, one diagram

I kept the same diagram, title and seed, and only changed the style. Pick any two:

:::image-picker[The same post in five styles, with no LoRAs.](a=2, b=5)
![A flat neon infographic of files, a funnel, a package and a gauge, with panels on both sides](./style-infographic.avif 'Neon infographic')
![The same steps as realistic machines of glass and metal on a busy circuit board, with glowing titles](./style-hardware.avif 'Isometric hardware')
![The same steps as a technical drawing on dark blue paper](./style-blueprint.avif 'Blueprint')
![The same steps as a bold poster in blue, cream and orange, with huge titles](./style-poster.avif 'Poster')
![The steps on the left as a green technical drawing, turning into a real machine on the right](./style-half-built.avif 'Half drawn, half built')
:::

They all have much more to say than the toys did, even without a LoRA. The **half drawn, half built** one is the most striking, but using the same trick on every cover would be lazy. I'm saving it for special posts.

The **hardware** was the one I liked: detailed and realistic, and not cartoonish. But it had two problems. The circuit board filled the whole background, so there was nowhere for your eyes to rest. And **the title used the same cyan and orange glow as the machines**, so it didn't stand out.

## Less background, more machine

The first fix was easy. I kept the detailed machines and used the half-built style's background: almost black, with a faint grid.

An empty background doesn't have to mean an empty cover. **I moved the detail into the machine.** It has five or six connected parts that show a step each, and everything around them stays quiet. Instead of being spread across the whole picture, the detail is in the part that explains the post.

## The title comes first

The second fix took much longer, because I wanted the title to belong in the scene but also be easy to read.

### Solid, not glowing

When everything glows, nothing stands out. I changed the titles from neon to a solid material, like painted metal or ceramic. The machines kept the light, and the title became the calmest, cleanest shape in the picture.

### Where the words go

A few words decided whether you could read the title at all:

| In the prompt                                                            | What happened                                                   |
| ------------------------------------------------------------------------ | --------------------------------------------------------------- |
| "Large letters standing on the floor"                                    | They tilted with the machine, which hid part of the title       |
| "Large solid 3D letters that belong to the scene"                        | They became a huge wall of letters behind the machine           |
| "At the top…", "at the bottom…" and "in front of everything else"        | You could read them, but some still tilted                      |
| "Not part of the isometric perspective… like the title on a film poster" | **Level and facing the front in all 20 covers I made that way** |

:::image-slider[The same post, seed and palette. Only the wording for the title changed.]
![A drawing desk in front of huge cream letters that it partly hides](./title-behind.avif 'Letters that belong to the scene')
![The same kind of desk between two smaller, clear title lines](./title-solid.avif 'In front of everything else')
:::

The last one in the table worked because it stopped giving the model two instructions that didn't fit together. An isometric scene has an angle, and a title that faces you doesn't. Calling it a **poster title** gave it a different set of rules from the machine:

:::image-slider[Glob with the "in front of everything else" wording and with the film poster wording. The scene and colours changed too, so compare the titles.]
![A production line of glass and metal, with thick cream titles that slope down to the right like the machine](./title-tilted.avif 'It tilts with the machine')
![A similar line with magenta light, between two level titles that face the front](./title-front.avif 'Like a film poster')
:::

### Straight, but still 3D

That fixed the angle, but the titles now looked **flat**, like text pasted on top. I'd also asked for "only the flat front faces", so the letters had lost their depth. Asking for "thick, chunky" letters brought it back, but they were so wide that they didn't fit on the card.

**Depth and angle are separate things**, so the prompt describes each one. The letters are tall and narrow, with soft edges, and their shallow depth "goes straight back, away from the viewer". The prompt also puts the top line near the top of the image, with a clear gap above the machine:

:::image-picker[Three title wordings on the same post. The seeds are different too.](a=1, b=3)
![Clear, flat cream titles that look pasted over the desk](./title-flat.avif 'Flat front faces')
![Very thick, wide 3D titles that almost fill the image](./title-chunky.avif 'Thick and chunky')
![Tall, narrow 3D titles with soft edges, above and below the desk](./title-final.avif 'Tall, with shallow depth')
:::

In the last test, **10 of 12** covers had titles like that. The other two were tilted, so I still choose from a few drafts.

Small overlaps are fine. I like a lamp that crosses a letter a little, as long as you can still read every word.

## Check the colours in grey

I tried six colour pairs, one for the titles and one for the machines. At first they all seemed to work, until I looked at them **as small cards in grey**.

Grey takes away the difference in hue, so you're left with how light or dark each part is. If a title only stands out because it's a different colour, it's much harder to read for some people with colour blindness, on a poor screen or at a small size. [WCAG's contrast ratio](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) compares lightness too, not hue. This isn't a WCAG test, but it's a quick way to find a weak title.

:::image-picker[The six pairs on the same scene. The first colour is the title's.](a=1, b=3)
![Ivory titles around a grey machine with teal light and one orange key](./palette-ivory.avif 'Ivory + teal')
![Yellow titles around a steel machine with a yellow key](./palette-yellow.avif 'Yellow + steel')
![Red-orange titles around a silver machine](./palette-vermilion.avif 'Vermilion + silver')
![White titles around a black machine with green parts](./palette-white.avif 'White + green')
![Pale blue titles around a copper machine](./palette-ice.avif 'Ice + copper')
![Lime titles around a violet machine](./palette-lime.avif 'Lime + violet')
:::

Vermilion looked great in colour. In grey, it was almost the same as the machine. Ivory barely changed:

:::image-slider[Each side shows the same card twice, in colour on the left and in grey on the right.]
![The red-orange titles are clear in colour, but in grey they blend in with the machine](./card-vermilion.avif 'Vermilion')
![The ivory titles are just as clear in grey as in colour](./card-ivory.avif 'Ivory')
:::

I chose **ivory titles on dark machines**. Ivory and white were the two clearest in grey, and ivory leaves the bright colours for something more useful.

## One colour for one idea

Once the title was clear, I wanted one bright detail to draw your eye to the main idea, like the one file a page really needs.

At first I described the scene, and said near the end of the prompt that "the key part" was green. **The green went to the wrong places.** It covered a whole stack of files and missed the key I wanted. It even made some of the ivory titles look green.

![A production line where a whole block of files is green, not just one](./colour-misplaced.avif 'I asked for exactly one green file card. The colour came at the end of the prompt, and spread.')

What worked was **putting the colour in the same sentence that introduces the object**, and using it nowhere else. My prompt for that post now says "one single thin glowing" lime card "stands alone on top of the rack". In the first eight covers I made this way, the colour landed on the right idea in seven.

## What every cover has now

- **A calm background:** almost black, with a faint grid and nothing else.
- **A machine that explains the post,** in five or six connected parts.
- **Two short title lines,** in solid 3D ivory letters, level and facing the front. They have to be clear on a 192 px card, even in grey.
- **One bright detail** for the main idea.
- **Light in one colour** that runs through the machine.

I make them at their final size, 1600 × 912. I did try upscaling and refining finished covers, but **it changed the letters and swapped some objects**, so I dropped it. My site never shows a cover wider than 1600 px, so I don't need a larger one anyway. I just trim a few rows to get 1600 × 900.

The model still makes mistakes, like spelling a title "THEMEE", so I make a few drafts and choose one. I can now do that with a command:

```sh
pnpm covers draft fewer-things --from 5001
pnpm covers use fewer-things 5001
```

You may have noticed that this post's cover matches the site's colour theme. Try changing the theme from the header. [The next post explains how it works](./2026-11-30-covers-that-change-with-the-theme), using one image and two small masks.
