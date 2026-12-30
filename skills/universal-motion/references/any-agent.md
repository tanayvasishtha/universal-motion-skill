# In any agent

The guide is plain text, the engine is one Node command, and a film is one file. Nothing here belongs to one company's model. Read the part that fits you.

## You have a terminal

Then you have everything. Whichever words your tools use for it: read files, write `film.js`, run `node .../engine/motion.mjs`, look at the picture it makes.

- **Chrome will not start.** Many agents run commands in a closed box, and Chrome needs to leave it: it opens a window that nobody sees and talks to it on this computer only. Ask the person to allow that one command. Do not look for a way round it. Until then, `dry my-film` runs the whole film without a browser: it needs only Node, takes less than a second, and names the line of any mistake.
- **A render takes minutes.** Run it in the background, or with a long time limit. If you can do neither, `render my-film 30 1` is the lightest, and shorter films are quicker.
- **On a server or in a container** install Chrome or Chromium, ffmpeg and a font with the letters you need. Set `CHROME` to its full path if it is not found.
- **You have room for little.** Read `SKILL.md`, then only the guide and the example of your style. `sound.md` can wait until the picture is right.

## You cannot see pictures

Say so to the person at the start, and let them be your eyes: ask them to open `my-film/index.html`, click on whatever looks wrong, and send you what *Copy for my agent* gives them. You still get a lot in words. `check` says which lines cannot be read in time, are cut off, or land on each other. `judge` says what is flat, empty, always in the middle or always the same length. `sync` and `listen` do the same for sound. Answer every `FIX` and `LOOK`. Never say a film looks good when nobody has looked.

## You are a chat with no computer

You can still write the film. Read `../CHAT.md`, which has all you need in one page, and give the person `film.js` to save. They run two commands.

## If you tend to play it safe

Do the thinking in `think.md` in writing, before you open a starter or an example, and fill in every line of `idea.md`. It is the first thing a hurried model leaves empty, and `dry` tells you when you did.

Some models hand over the starter with new words in it. The starter is there to show how a file is built. Before you render, compare: if your shots are the starter's shots, you have not begun. Draw the one shot nobody asked for.
