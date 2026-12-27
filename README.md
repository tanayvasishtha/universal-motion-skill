# Universal Motion Skill

**Ask your coding agent for a video. Get one worth posting.**

![Universal Motion in twenty seconds](videos/reel.webp)

The lamp, the storm, the planets, the coffee, the light on all of them and the music are made in code. No footage, no templates, no video editor. The one screenshot is a real page. [Watch it with sound](videos/reel.mp4).

```bash
npx skills add tanayvasishtha/universal-motion-skill
```

Pick all of them when it asks, since they share one engine. Then ask: *"make a launch video for my app, here is the site."*

## Eleven styles, eleven skills

Ask for one by name, or say what you need and it picks for you.

| | |
|---|---|
| **[Launch video](skills/cinematic-launch-video/SKILL.md)**<br>One object, one light, a dark room<br>![Dusk](videos/dusk.webp)<br>[watch](videos/dusk.mp4) | **[Product demo](skills/product-demo-video/SKILL.md)**<br>A 3D camera over your real screenshot<br>![Subtitles](videos/tour.webp)<br>[watch](videos/tour.mp4) |
| **[Cinematic edit](skills/cinematic-edit-video/SKILL.md)**<br>Your clips, or painted scenes, cut to a beat<br>![Storm](videos/storm.webp)<br>[watch](videos/storm.mp4) | **[Pencil explainer](skills/pencil-explainer-video/SKILL.md)**<br>A line that draws the answer<br>![Why is the sky blue?](videos/sky.webp)<br>[watch](videos/sky.mp4) |
| **[Pixel game](skills/pixel-art-video/SKILL.md)**<br>An old video game about something real<br>![Monday](videos/monday.webp)<br>[watch](videos/monday.mp4) | **[Logo motion](skills/logo-motion-video/SKILL.md)**<br>The logo never moves. The world does<br>![He never moved](videos/filegizmo.webp)<br>[watch](videos/filegizmo.mp4) |

**[Play](videos/play.mp4)** is one play button in fourteen materials, cut to a drop. Nothing in it was filmed, and the letters it is made of are the code that draws it.

![Play](videos/play.webp)

**[Faster](videos/faster.mp4)** is a [manifesto edit](skills/manifesto-edit-video/SKILL.md): one belief, said with machines and drums. In the drop, nobody wrote the cuts down. The kick drum turns the page.

![Faster](videos/faster.webp)

**[Round](videos/round.mp4)** is one circle that cannot settle: coffee, a record, the moon, an egg, a clock. The engine has [seventeen ways](skills/universal-motion/references/joins.md) from one shot to the next, and here each is picked for what is on screen. The orange is sliced. The clock melts.

![Round](videos/round.webp)

**[Goodnight](videos/goodnight.mp4)** is one shape from start to finish, without a single cut. When the button turns off the music in the house, the music in the film stops too.

![Goodnight](videos/goodnight.webp)

| | | |
|---|---|---|
| **[Aesthetic video](skills/aesthetic-video/SKILL.md)**<br>Slow light and quiet words<br>![Morning](videos/morning.webp)<br>[watch](videos/morning.mp4) | **[Data story](skills/data-story-video/SKILL.md)**<br>True numbers, drawn as the thing itself<br>![Sunlight](videos/sunlight.webp)<br>[watch](videos/sunlight.mp4) | **[Product demo, for phones](skills/product-demo-video/SKILL.md)**<br>No screenshot yet? It draws one<br>![Tidewise](videos/tidewise.webp)<br>[watch](videos/tidewise.mp4) |

| | |
|---|---|
| **[Cut paper story](skills/cut-paper-video/SKILL.md)**<br>Card, scissors and stop motion<br>![The bench](videos/bench.webp)<br>[watch](videos/bench.mp4) | **[Kinetic typography](skills/kinetic-typography-video/SKILL.md)**<br>Every word does what it says<br>![Words](videos/words.webp)<br>[watch](videos/words.mp4) |

Three more to watch: [moths, moons and an eclipse](videos/moth.mp4), [what a slice of bread sees](videos/toast.mp4), and [an imaginary bakery](videos/pennybun.mp4). Dusk, Tidewise, Goodnight and Penny Bun are not real products. Distances in the sunlight film come from the NASA planetary fact sheet.

## The film conducts the music

Most tools put a loop under the pictures. Here the music is written to the film, shot by shot, so it does what the picture does:

- **[Play](videos/play.mp4)** climbs, stops dead, then drops, with a new picture on every hit.
- **[Goodnight](videos/goodnight.mp4):** a button turns off the music in the house, and the film goes silent.
- **[Tidewise](videos/tidewise.mp4):** the sea covers the page, and the tune carries on under water.
- **[Why is the sky blue?](videos/sky.mp4)** ends its question one note short. The answer takes the last step.
- **[Sunlight](videos/sunlight.mp4):** eight planets light up as eight notes, one octave.
- **[The bench](videos/bench.mp4):** one melody through four seasons. In winter, only the piano knows it.
- **[Words](videos/words.mp4):** every word sounds like what it says.

It is all made in code, so there is nothing to license:

- **Fifteen bands**, from a hard drop and strings in a great hall to a jazz club, a music box and an old games machine
- **Chords that change on the cut**, that climb, stop dead and drop with the picture
- **Instruments that things on screen can play**, always in key, and thirty-nine effects
- **A drummer who listens.** Hits lean and breathe, and every fourth bar ends with a turn
- **Mixed and mastered for you**, wide in headphones and whole on a phone, at the loudness video sites play at, and kept easy on the ears
- **Or your own song.** It finds the beat, so the cuts can land on it

## And the picture hears it

The soundtrack is made before the first frame, so every drawing knows every note, also the ones still to come:

```js
hear.hit('kick')      // jump on it
hear.until('snare')   // set off early and arrive on it
hear.count('kick')    // the next picture on every kick
hear.level('low')     // breathe with the bass
```

Then it is measured. `sync` lists each jump in the picture and how far it is from its sound, in thousandths of a second.

## What makes it look expensive

- **Real light.** Objects, glass, water and planets are lit for every pixel, with reflections and soft shadows.
- **Any material.** Give it a logo, and it can be dust, dots, letters, fur, shards, metal, fire or a lit up office block.
- **Cuts that mean something.** The camera lines up the moon with an egg, and one becomes the other. Pages turn, paper tears, light leaks in, each with a soft sound of its own.
- **Print.** Any painted scene in woven squares like an old screen, or in dots like a newspaper, in your own colours.
- **Camera blur.** Fast moves are drawn six times inside each frame, like an open shutter.
- **Any language.** Titles move word by word in Hindi, Arabic, Chinese, Japanese, Korean or Thai, with joined letters kept whole.
- **An idea first.** The guide makes your agent find one only your product could own, then checks every shot against it.
- **Never the same film twice.** Eleven looks, and a list of tired things it may not put on screen.

## How to ask

> launch video for our new headphones, dark and expensive
>
> explain how a vaccine works, drawn by hand, 20 seconds
>
> cut these clips to this song
>
> turn this table into a story for Instagram

Then keep talking: "shot 3 is boring", "make it calmer", "hold the last line longer".

## What you need

Node 22 or newer, Google Chrome and ffmpeg. No packages, no account, no key. Your files stay on your computer: the engine sends nothing anywhere. What your agent reads goes to the agent you use, as always.

You can also copy the folders in `skills/` into `~/.claude/skills/`. The style skills share one engine in `universal-motion`, so keep that one.

## By hand

```bash
MOTION="node skills/universal-motion/engine/motion.mjs"
$MOTION new my-film launch # or product, edit, aesthetic, words, data, still, pencil, pixel, paper, manifesto
$MOTION sheet my-film      # every shot in one picture
$MOTION strip my-film      # how each shot moves
$MOTION render my-film     # my-film/out/film.mp4
$MOTION render my-film 60  # the same at 60 pictures a second
$MOTION clear my-film      # see-through, to lay over a page or other footage
$MOTION sound my-film      # new sound under the same pictures
$MOTION listen my-film     # the film, its loudness and every pitch in one picture
$MOTION sync my-film       # is every cut on its sound?
$MOTION check my-film      # flashing, cut-off words, sound level, ending
$MOTION sounds my-sounds   # every music style and effect, to listen to
$MOTION beats song.mp3     # its speed, and where the first beat is
```

A film is one file, `film.js`. Open `index.html` beside it to watch while you edit, with sound. A shot is a name, a length, and what to draw:

```js
shot('the reveal', beat(0, 4), q => glsl(studio({ shape: 'length(p) - .6', side: '4. - t' }), q, COLOURS)),
shot('the leap', beat(4, 6), footage('dive', { look: 'ink', echo: 5, speed: .5 }), { sound: 'whoosh' }),
shot('the title', beat(6, 9), q => bg(INK) + say.rise('Made to move.', { c: '#fff' })(q), { thump: true }),
```

## Good to know

- A 15 second film takes one to five minutes to render on a laptop.
- It makes films. It does not cut talking-head videos or write captions.
- Use only clips, songs and logos that are yours or that you have a licence for.
- The flashing check is a rough guide, not a medical test.

Want to add a style? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT for the code. The FileGizmo name, robot and screenshots are not covered. Space Grotesk, used in most of the examples, is under the SIL Open Font License.

Made by the people behind [FileGizmo](https://filegizmo.com), file tools that run in your browser.
