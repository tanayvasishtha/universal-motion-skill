---
name: pencil-explainer-video
description: "Makes a hand-drawn explainer: a pencil line draws itself on cream paper and shows how something works. Use when someone asks for an explainer video, whiteboard or doodle animation, a how it works film, a science or lesson video, or a process shown simply. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Pencil explainer

One style of Universal Motion: a line that draws the answer. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** Which single line is the answer?

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/pencil.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/sky/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film pencil`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
