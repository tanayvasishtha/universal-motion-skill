---
name: logo-motion-video
description: "Makes a logo or mascot film where the mark holds perfectly still in the centre while the world cuts around it, and the last line says why. Use when someone wants a logo animation, brand film, mascot video, channel intro or an identity piece, or has a promise that never changes. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Logo motion

One style of Universal Motion: the logo never moves while the world does. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** It never moved, because ___.

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/story.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/filegizmo/film.js`, where the logo never moves, or `../universal-motion/examples/play/film.js`, where it is made of something new on every beat. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film still`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
