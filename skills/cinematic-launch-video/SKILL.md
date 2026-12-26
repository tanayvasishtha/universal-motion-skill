---
name: cinematic-launch-video
description: "Makes a cinematic, keynote-style launch video for a product: a real 3D object in a dark room, light sliding along its edges, one close detail, the moment it comes alive, then the name. Use when someone wants a product reveal, launch video, teaser, hardware or app announcement, cinematic 3D product shot, or something premium and modern. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Cinematic launch video

One style of Universal Motion: a keynote-style product reveal. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** What does the product do in the one second it comes alive? Build the film around that second.

1. Read `../universal-motion/SKILL.md`. Skip its step 1, since the style is chosen.
2. Read `../universal-motion/references/launch.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/dusk/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film launch`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
