# Universal Motion Skill

**Motion videos made by your coding agent.** Five styles, eight example films, one install.

![A boat in a storm, and a lighthouse](videos/storm.gif)

There is no footage in this. The sea, the sky, the lamp and the sound are all made in code. [Watch it with sound](videos/storm.mp4), or [read the file that made it](skills/universal-motion/examples/storm/film.js).

```bash
npx skills add tanayvasishtha/universal-motion-skill
```

Then ask: *"make a launch video for my app, here is the site."*

## Five styles

### 1. Cinematic edit
Your clips, or painted scenes, in ink black and white or burning heat colours. Echo trails, matching shapes, cuts on the beat.

![Moths, moons and an eclipse](videos/moth.gif)

[moth.mp4](videos/moth.mp4) · [storm.mp4](videos/storm.mp4)

### 2. Product film
A camera over your real screenshot, or a phone drawn for you. Type that lands, buttons that grow into windows.

| with a real screenshot | with a drawn phone |
|---|---|
| ![A subtitle tool](videos/tour.gif) | ![A tide app](videos/tidewise.gif) |

[tour.mp4](videos/tour.mp4) · [tidewise.mp4](videos/tidewise.mp4), for an imaginary app

### 3. Moving words
Every word does what it says.

![Fall, stretch, heavy, whisper](videos/words.gif)

[words.mp4](videos/words.mp4)

### 4. Data story
One question, true numbers, drawn as the thing itself.

![How old is sunlight?](videos/sunlight.gif)

[sunlight.mp4](videos/sunlight.mp4). Distances from the NASA planetary fact sheet.

### 5. Still mark
Your logo never moves while the world cuts around it. Then the last line says why.

| FileGizmo | an imaginary bakery |
|---|---|
| ![He never moved](videos/filegizmo.gif) | ![Our bun did not](videos/pennybun.gif) |

[filegizmo.mp4](videos/filegizmo.mp4) · [pennybun.mp4](videos/pennybun.mp4)

## What you need

Node 22 or newer, Google Chrome and ffmpeg. No packages. You can also copy `skills/universal-motion` into `~/.claude/skills/`.

## How to ask

> cut these clips to this song, dark and dramatic
>
> make a vertical teaser for our new feature
>
> turn this table into a 15 second story

Then keep talking: "shot 7 is boring", "make the boat bigger", "hold the last line longer".

## What is inside

- **Looks for footage.** Ink, heat and night, with echo, smear, negative, slow motion and reverse. Or bring your own five colours.
- **Painted sights.** A stormy sea, lightning, a lighthouse, an eye, sunset, moon, eclipse, a boiling star, planets.
- **Beat finder.** Give it a song and it tells you the speed and where the first beat is. No song? It makes a tune in code, with nothing to license.
- **Type, charts and counters** that shrink to fit the page.
- **3D without a library**, lit and drawn by your graphics card.
- **Every size.** Wide, tall, portrait and square.
- **It checks its own work.** Does it flash too hard? Are words cut off or too small? Does the ending hold? Did the still logo move?

## By hand

```bash
MOTION="node skills/universal-motion/engine/motion.mjs"
$MOTION new my-film edit   # or product, words, data, still
$MOTION beats song.mp3     # its speed, and where the first beat is
$MOTION sheet my-film      # every shot in one picture
$MOTION strip my-film      # how each shot moves
$MOTION render my-film     # my-film/out/film.mp4
$MOTION check my-film
```

A film is one file, `film.js`. Open `index.html` beside it to watch while you edit. A shot is a name, a length, and what to draw:

```js
shot('the leap', beat(2, 4), footage('dive', { look: 'ink', echo: 5, speed: .5 })),
shot('the sea', beat(4, 7), painted(sight.sea(1.1), { look: 'ink', zoom: q => 1 + q * .05 })),
shot('the title', beat(7, 10), q => bg(INK) + say.rise('Made to move.', { c: '#fff' })(q), { enter: 'slab' }),
```

## Good to know

- A 14 second film takes one to four minutes to render on a laptop. Painted seas and long echo trails are the slow part.
- It does not cut talking-head videos or write captions.
- Use only clips, songs and logos that are yours or that you have a licence for.
- The flashing check is a rough guide, not a medical test.

## Thanks

We studied other open skills before building this, and learned from how they work: [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft), [motion-design-skill](https://github.com/LottieFiles/motion-design-skill), [motion-skills](https://github.com/iart-ai/motion-skills), [motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills), [viral-hook-launch](https://github.com/atharvamhaske/viral-hook-launch) and [launch-video-skill](https://github.com/SiddDevZ/launch-video-skill). If you work in React and Remotion, start with video-shotcraft. The ink and heat style was sparked by [an edit from @Oasiszn](https://x.com/Oasiszn/status/2136854556084478020). The code, scenes and sound here are our own.

## Licence

MIT for the code. The FileGizmo name, robot and screenshots are not covered. Space Grotesk, used in most of the examples, is under the SIL Open Font License.

Made by the people behind [FileGizmo](https://filegizmo.com), file tools that run in your browser.
