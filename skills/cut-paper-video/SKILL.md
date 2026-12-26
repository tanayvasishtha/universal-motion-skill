---
name: cut-paper-video
description: "Makes a cut paper story in stop motion: coloured card, hard little shadows, one set that stays while time goes by. Use when someone wants a paper, collage, craft, storybook or stop motion look, a seasonal or holiday video, a charity or community film, or a story about people. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Cut paper story

One style of Universal Motion: cut paper and stop motion. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** What stays the same while everything around it changes?

1. Read `../universal-motion/SKILL.md`. Skip its step 1, since the style is chosen.
2. Read `../universal-motion/references/paper.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/bench/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film paper`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
