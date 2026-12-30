---
name: pixel-art-video
description: "Makes a pixel art film that plays like an old video game about a real subject: press start, a level, a boss, a win and a twist. Use when someone wants something fun, retro, 8-bit, arcade or nostalgic, a game trailer, a funny launch, a birthday or team video. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Pixel art game

One style of Universal Motion: an 8-bit game about something real. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** You are ___, you collect ___, you dodge ___, the boss is ___.

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/pixel.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/monday/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film pixel`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
