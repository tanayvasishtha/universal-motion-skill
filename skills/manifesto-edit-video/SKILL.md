---
name: manifesto-edit-video
description: "Makes a manifesto edit about technology, progress or a company's belief: stark black and white, one machine and one word on every beat, a silence, then a drop where the drums turn the pages. Use when someone wants a founder edit, a tech or acceleration edit, an 'e/acc' or 'build' edit, a hype video about an industry, a company manifesto, a recruiting film, or shares an edit of founders and rockets and wants one like it. Any size, with music made in code or their own song. Needs Node 22, Google Chrome and ffmpeg."
---

# Manifesto edit

One style of Universal Motion: one belief, said with machines and drums. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** What do they believe that a sensible person could disagree with? If nobody could, it is a slogan. Ask again.

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/manifesto.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/references/monument.md` and `../universal-motion/examples/permission/film.js` for words as large as buildings, or `../universal-motion/examples/faster/film.js` for black and white machines. Your film should be as rich as those and look nothing like them.
4. `node ../universal-motion/engine/motion.mjs new my-film manifesto`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
