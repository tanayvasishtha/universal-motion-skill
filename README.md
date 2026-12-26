# Universal Motion Skill

**Motion videos made by your coding agent.** Cut your clips into a film, launch a product, or build a whole world out of code. Nothing to install but the skill.

![The moth film](examples/moth/film.gif)

There is no footage in this one. The eye, the sea, the moon and the moths are all painted in code, and so is the sound. [Watch it with sound](examples/moth/film.mp4) or [read the file that made it](examples/moth/film.js).

## Three styles

### Cinematic edit
Your clips in ink black and white or burning heat colours, with echo trails and cuts on the beat. No clips? It paints the scenes. That is the film above.

### Product film
Type that falls and lands, a 3D camera over your real screenshots, a button that grows into a window, numbers that roll.

![The product film](examples/tour/film.gif)

### Still mark
Your logo never moves while the world cuts around it. Then the last line says why.

![The FileGizmo film](examples/filegizmo/film.gif)

## Install

```bash
npx skills add tanayvasishtha/universal-motion-skill
```

Or copy `skills/universal-motion` into `~/.claude/skills/`. You need Node 22 or newer, Google Chrome and ffmpeg.

## Use

Just ask:

> make a launch video for my app, here is the site
>
> cut these clips to this song, dark and dramatic
>
> make a vertical teaser for our new feature

Then keep talking: "shot 7 is boring", "make the moth bigger", "hold the last line longer".

## What is inside

- **Looks for footage.** Ink, heat and night, with echo, smear, negative, slow motion and reverse. Or bring your own five colours.
- **Beat finder.** Give it a song and it tells you the speed and where the first beat is, so cuts land on it. No song? It makes a tune in code, with nothing to license.
- **Moving type, charts and counters** that shrink to fit the page.
- **3D without a library**, lit and drawn by your graphics card.
- **Every size.** Wide, tall, portrait and square.
- **It checks its own work.** Does it flash too hard? Are any words cut off or too small? Does the ending hold? Did the still logo move?
- **No packages.** It uses the Chrome and ffmpeg you already have. A film is one file you can read.

## By hand

```bash
MOTION="node skills/universal-motion/engine/motion.mjs"
$MOTION new my-film edit   # or product, or still. Then change my-film/film.js, and open my-film/index.html
$MOTION beats song.mp3     # its speed, and where the first beat is
$MOTION sheet my-film      # every shot in one picture
$MOTION render my-film     # my-film/out/film.mp4
$MOTION check my-film
```

A shot is a name, a length, and what to draw:

```js
shot('the leap', beat(2, 4), footage('dive', { look: 'ink', echo: 5, speed: .5 })),
shot('the title', beat(4, 7), q => bg(INK) + say.rise('Made to move.', { c: '#fff' })(q), { enter: 'slab' }),
```

## Examples

| film | style | what it shows |
|---|---|---|
| [`moth`](examples/moth/film.js) | cinematic edit | looks, echo, one circle that links every shot |
| [`tour`](examples/tour/film.js) | product film | type, a camera over a real screenshot, a rolling number |
| [`filegizmo`](examples/filegizmo/film.js) | still mark | 21 shots around a robot who never moves |
| [`pennybun`](examples/pennybun/film.js) | still mark | the same idea for an imaginary bakery |

## Good to know

- A 14 second film takes one to two minutes to render on a laptop. Long echo trails are the slow part.
- It does not cut talking-head videos or write captions.
- Use only clips, songs and logos that are yours or that you have a licence for.
- The flashing check is a rough guide, not a medical test.

## Thanks

We studied other open skills before building this, and learned from how they work: [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft), [motion-design-skill](https://github.com/LottieFiles/motion-design-skill), [motion-skills](https://github.com/iart-ai/motion-skills), [motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills), [viral-hook-launch](https://github.com/atharvamhaske/viral-hook-launch) and [launch-video-skill](https://github.com/SiddDevZ/launch-video-skill). If you work in React and Remotion, start with video-shotcraft. The ink and heat style was sparked by [an edit from @Oasiszn](https://x.com/Oasiszn/status/2136854556084478020). The code, scenes and sound here are our own.

## Licence

MIT for the code. The FileGizmo name, robot and screenshots are not covered. Space Grotesk, used in two examples, is under the SIL Open Font License.

Made by the people behind [FileGizmo](https://filegizmo.com), file tools that run in your browser.
