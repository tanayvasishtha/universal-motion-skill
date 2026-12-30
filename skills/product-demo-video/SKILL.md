---
name: product-demo-video
description: "Makes a product demo video from real screenshots or a drawn phone: moving type, a 3D camera over the interface, buttons that grow into windows, numbers that roll. Use when someone wants an app demo, SaaS launch video, feature announcement, website promo, app store video or a vertical teaser for software. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Product demo video

One style of Universal Motion: a clear film of an app or site. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** What is the one problem people have before they open it? Say it in five words, then show the screen that ends it.

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/product.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/tour/film.js` for a real screenshot, `../universal-motion/examples/tidewise/film.js` for a drawn phone, or `../universal-motion/examples/goodnight/film.js` for one shape that becomes everything. Your film should be as rich as those and look nothing like them.
4. `node ../universal-motion/engine/motion.mjs new my-film product`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
