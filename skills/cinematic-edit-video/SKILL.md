---
name: cinematic-edit-video
description: "Makes a cinematic edit in very few colours: real clips or scenes painted in code, in ink black and white or burning heat colours, with echo trails, matched shapes and cuts on the beat. Use when someone wants a hype edit, trailer, sports or fashion edit, music visual, moody intro, wants their footage cut to a song, or says 'make it hit'. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Cinematic edit

One style of Universal Motion: clips or painted scenes, cut hard to a beat. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** Which shape runs through every shot? Find it before you choose the shots.

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/edit.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/storm/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film edit`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
