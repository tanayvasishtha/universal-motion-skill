# Universal Motion Skill

**Launch videos for any product, made by your coding agent.** Your logo holds perfectly still while the world cuts around it. Then the last line says why.

![The FileGizmo film](examples/filegizmo/film.gif)

> He never moved.
> Neither do your files.

[Watch it with sound](examples/filegizmo/film.mp4). It was made with this skill, for [FileGizmo](https://filegizmo.com), file tools that run in your browser. Pause on the QR code, it works.

## Why another one

Logo-stays-still clips are everywhere this month, and most could belong to anyone. This skill starts with one question: **what do you promise that never changes?** The stillness becomes the point, not a trick.

- **A story.** Hello, the world, something tries to move it, the reason.
- **The cuts play a tune.** Each cut is one soft note, made in code. There is no music to license.
- **Nothing to install.** It uses the Chrome and ffmpeg you already have. No npm packages, no React.
- **It checks itself.** Did the logo move? Does it flash too hard? Does the ending hold long enough to read?
- **Flat and 3D.** Bold flat graphics, with lit 3D scenes between them, drawn by your graphics card. No 3D library.
- **Live preview.** Open one HTML file and watch your edits.

## Install

```bash
npx skills add tanayvasishtha/universal-motion-skill
```

Or copy `skills/universal-motion` into `~/.claude/skills/`. You need Node 22 or newer, Google Chrome and ffmpeg.

## Use

> make a motion video for my product, here is the site

It finds your promise, writes the last lines with you, draws the scenes, and gives you a 1080p mp4 with sound.

Then just talk: "shot 7 is boring", "make the drag funnier", "hold the last line longer".

## By hand

```bash
MOTION="node skills/universal-motion/engine/motion.mjs"
$MOTION new my-film        # then edit my-film/film.js, and open my-film/index.html
$MOTION sheet my-film      # every shot in one picture
$MOTION render my-film     # my-film/out/film.mp4
$MOTION check my-film
```

A shot is a name, a length, and some SVG:

```js
shot('vinyl', 9, q => bg('#ff7a30') + dot(960, 540, 620, INK) + dot(960, 540, 188, '#ffd21f'))
```

## Examples

| | the promise | the last lines |
|---|---|---|
| [`filegizmo`](examples/filegizmo/film.js) | files are never uploaded to our servers | He never moved. / Neither do your files. |
| [`pennybun`](examples/pennybun/film.js), an imaginary bakery | the price stays the same | Everything went up. / Our bun didn't. |

Same skill, a different promise, a different world:

![The Pennybun film](examples/pennybun/film.gif)

## Good to know

- It makes videos from scratch. It does not edit footage you already have.
- There is one style so far: the logo holds still. Films are 1920 x 1080.
- The flashing check is a rough guide, not a medical test.
- Only make films for products you own or work for.

## Thanks

The still-logo format was going round X in December 2026. [viral-hook-launch](https://github.com/atharvamhaske/viral-hook-launch) and [launch-video-skill](https://github.com/SiddDevZ/launch-video-skill) are two other good skills for it, and they led us to try a different ending. The code, scenes and sound here are our own.

## Licence

MIT for the code. The FileGizmo name, robot and screenshots are not covered. Space Grotesk, used in that example, is under the SIL Open Font License.
