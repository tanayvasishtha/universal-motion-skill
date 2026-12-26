---
name: universal-motion
description: Makes a 9 to 14 second motion graphics video for any product, with a plot twist. The logo or mascot holds perfectly still while the world cuts around it, the cuts play a small tune, and the ending reveals why it never moved. Use when someone wants a launch video, product teaser, brand film, logo video or hype clip for X, LinkedIn or a landing page, or shares a "logo stays still, everything changes" clip and wants their own. Needs only Node 22, Google Chrome and ffmpeg. Not for editing existing footage, talking heads, long explainers or screen recordings.
---

# Universal Motion

Plenty of clips keep a logo still while pictures flash past. They look good and say nothing. In this one, **the stillness is the story**: the viewer notices that the mark never moved, and the last lines say why that matters.

FileGizmo's film shows the shape. A robot sits through a photo, a record, a passport and a QR code. Someone tries to drag him into an upload box and fails. "He never moved." "Neither do your files." Then he winks.

`MOTION` below means `node <this skill's folder>/engine/motion.mjs`.

## 1. Find the twist first

Read their site or repo. Then finish this sentence with them: **"It never moved, because ___."** It has to be true, about this product only, and short.

| product | why it holds still | the last lines |
|---|---|---|
| files stay on your device | nothing leaves | He never moved. / Neither do your files. |
| a price that does not rise | the number is fixed | Everything went up. / We didn't. |
| a backup tool | it is always there | Everything changed. / It was still there. |
| a calm to-do app | it does not nag | All that noise. / Not one ping. |

If you cannot fill the blank, ask one question: *what do you promise that never changes?* Do not draw anything until you have the line. Read `references/story.md` for how to build up to it.

Never invent users, numbers, reviews or awards. Check that the last line is true for the whole product, not just part of it.

## 2. Give the mark a job in every shot

Ask of each scene: **what is the mark here?** The label of the record. The photo in the passport. The one lit window. If it is only sitting on top of a pattern, cut the scene.

Write 12 to 18 shots. At least half should be things only this product touches. The kit has 19 stock scenes; use them to fill gaps, not to carry the film.

## 3. Make it

```
MOTION new my-film        copies a starter into my-film/
```

Edit `my-film/film.js`, and open `my-film/index.html` in Chrome to watch while you work. A shot is a name, a length in thirtieths of a second, and a function that returns SVG for a 1920 x 1080 page. `q` is seconds into the shot.

```js
shot('vinyl', 9, q => bg('#ff7a30') + dot(960, 540, 620, INK) + dot(960, 540, 188, '#ffd21f'))
```

- The engine adds the mark itself, at the centre, so a shot cannot move it. Leave the middle 260 x 260 clear.
- Mark one shot `{ alive: true }`, normally the last. Only there may the mark blink, smile or wink. That small movement is the reward.
- Helpers and stock scenes are in `kit.js`: `line say photo record filmstrip sheet wave selected passport calendar lighthouse window cards screens tug end`, and in 3D `documents city tunnel`.
- **Mix flat and deep.** Every four or five flat shots, use one lit 3D shot, and hold it longer (16 to 20). `glsl(code, q, colours)` draws your own: write `vec3 scene(vec2 p, float t)`, and look at `documents` in `kit.js` for a full example with shadows. Colours are six-digit hex.
- Each shot lands with a small kick and settles, so the world has weight while the mark stays put. `{ calm: true }` turns that off.
- `pixels(q, colours)` at the end of a shot makes the picture arrive in blocks. Once per film is enough.
- Real product screens go through `scene.screens`. Use sample data, never a customer's.

**The tune.** Each cut plays one soft note. `tune.notes` are steps of a five-note scale, so nothing clashes: go up through the build, and come home at the end. `{ thump: true }` adds a low knock for a heavy cut, `{ quiet: true }` skips the note.

## 4. Look hard

```
MOTION sheet my-film      every shot in one picture
MOTION frame my-film 210  one frame at full size
```

Open the sheet and look at it. For each shot, ask:

1. Can I name it in half a second?
2. Does it differ from the ones beside it in colour and in how full it is?
3. Is any text cut off, touching something, or too small for a phone?
4. With a rival's logo in the middle, would it still work? Then it is not theirs yet.

Fix one shot at a time and look again.

## 5. Render and check

```
MOTION render my-film     out/film.mp4, 1080p with sound, about a minute
MOTION check my-film      did the mark move, does it flash too hard, does the ending hold
```

Every `FIX` has to go. For flashing, make the shots longer or bring neighbours closer in brightness. The check is a rough guide, not a medical test, so say so if they ask.

You cannot hear the tune. Tell them that, and ask them to play it once with sound.

Hand over the video, the twist in one sentence, and anything on screen that was sample data.
