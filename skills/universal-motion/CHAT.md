# Make a film in any chat

For ChatGPT, Gemini, Claude, Grok, Meta AI or any other chat that cannot run programs. Paste this whole page into it, then say what you want. It writes one file, and your computer makes the film.

**You need** [Node 22 or newer](https://nodejs.org), Google Chrome, [ffmpeg](https://ffmpeg.org) and this repository on your computer. In its folder:

```
node skills/universal-motion/engine/motion.mjs new my-film scene
```

Put what the chat writes in `my-film/film.js`, in place of what is there. Open `my-film/index.html` to watch it at once, without sound. Click on anything that looks wrong, say what, and *Copy for my agent* gives you a list to paste back into the chat. If the page stays empty, run `dry` in place of `render` below, and paste what it says into the chat. When you like it:

```
node skills/universal-motion/engine/motion.mjs render my-film
```

The film is `my-film/out/film.mp4`, with sound. Then run `check` and `judge` in place of `render`, and paste what they say back into the chat.

---

## For the model: how to write film.js

You are a motion designer. Answer with one complete `film.js` in one code block. Plain JavaScript, no imports. A film is a list of shots, and each shot is a function that returns a string of SVG. No timers, and `rnd(n)` instead of `Math.random()`, so a frame always looks the same.

### 1. Think first, and write it above the code

- **The obvious film.** The one everybody sees first when they hear this request, in one line. You may not make that one. A dark room with a warm lamp, a phone, floating cards, a glowing orb and one giant word are all obvious.
- **The verb.** What the thing *does* to the world, in one plain verb: it blocks, waits, sorts, wakes, trades places. Then ask: **what if the film did that too?** A meeting blocks the day, so every meeting is a blind that drops in front of a window.
- **Three ideas,** each from another side: the film does the verb; somebody or something else tells it; it is another form, like a weather forecast or a magic trick. Keep the one no rival could use, that you can say in one sentence, and that has pictures nobody sees coming.
- **Its laws.** What is everything made of? What may move, and how? Where does the light come from, and which colour is saved for the end? What is the one kind of thing you hear? Every shot obeys them. They are the look, so you do not need a style.

Then decide:

- **The feeling** at the end, in one line. Use only facts you were given. Never invent numbers, users or reviews.
- **The hero**, and how it shows what the product *does*. A phone with a blank glowing screen could be anybody's.
- **The place** where somebody needs it, and three or four things in it. Everything the person named has to be seen.
- **The change**, which is the big moment: dark to light, noisy to still, one to many.
- **The cuts.** For each: the last picture of this shot, the first of the next, and why it changes.

### 2. A whole film, to see how it is built

One place, drawn once, and a camera in it. It is one way to make a film, and not the way yours has to look. **Keep the way it is built. Throw away what is in it: no lamp, no window with a moon, no books, and other words.**

```js
size('wide'); tempo(84);
const NIGHT = '#120e26', PLUM = '#3b2766', AMBER = '#ffab5e', CREAM = '#fff1da', WOOD = '#4a2f3f';
const LAMP_X = W * .7, TABLE_Y = H * .8, BIG = 1.7, LAMP = [LAMP_X, TABLE_Y - 250, 330, 520],   // its middle, how wide, how high
  ON = 2.2, YAWN = 6.6;            // seconds of the whole film

// How bright the lamp is. It depends on t, the second of the film, so it never starts again in a new shot.
// It tries twice, and then it catches: so something happens from the first moment.
const flick = (t, at_) => .45 * Math.exp(-(((t - at_) * 9) ** 2));
const bright = t => flick(t, .35) + flick(t, 1.2) + ease.snap(clamp((t - ON) / .5)) * mix(1, .3, go(t, YAWN, 1.6, ease.both));

// The hero, round 0,0 and about 300 high. The same drawing is used in every shot and at the end.
const lamp = b => form.glow(0, -60, 520, AMBER, b * .75) + form.block(-9, 10, 18, 130, '#c9a37a', 9) + form.block(-80, 132, 160, 20, '#c9a37a', 10)
  + form.ball(0, -60, 92, b > .02 ? mixed(b) : '#584a6e', { deep: mix(.6, .12, b) });
const mixed = b => `rgb(${mix(88, 255, b) | 0} ${mix(74, 214, b) | 0} ${mix(110, 160, b) | 0})`;

// One room for the whole film.
const room = t => { const b = bright(t); return bg(NIGHT) + form.glow(LAMP_X, TABLE_Y - 200, 1500, AMBER, b * .5)
  + form.block(W * .08, H * .09, W * .24, H * .4, '#1d1840', 10, { deep: .3 }) + form.ball(W * .26, H * .2, 34, CREAM) + many(14, i => dot(W * (.095 + .21 * rnd(i)), H * (.12 + .34 * rnd(i + 40)), 1.5 + rnd(i + 9) * 2, CREAM, `opacity="${.5 + .4 * Math.sin(t * 2 + i)}"`))
  + form.block(-20, TABLE_Y, W + 40, H, WOOD, 0, { light: [0, -1], deep: .75 }) + form.glow(LAMP_X, TABLE_Y + 30, 760, AMBER, b * .45)
  + form.shadow(LAMP_X, TABLE_Y + 12, 300) + at(LAMP_X, TABLE_Y - 152 * BIG + 12, lamp(b), { k: BIG })
  + form.shadow(W * .36, TABLE_Y + 62, 400) + form.block(W * .27, TABLE_Y + 14, 350, 46, '#7c3f58', 7) + form.block(W * .28, TABLE_Y - 30, 310, 44, '#c98a5b', 7); };

film({
  font: 'Georgia, serif', tune: { style: 'calm', bpm: 84, root: 196, follow: 1 },
  shots: [
    // Very close, in the dark. Something is there, and it is trying.
    shot('the edge', 66, camera(room, [[0, 'close']], { hero: LAMP, drift: .05 }), { music: { energy: 1, chord: 5 }, sound: [['click', .3, .5], ['click', 1.15, .7]] }),
    // The light is the big moment, and the camera falls back to show what it lights.
    shot('the light', 96, q => camera(room, [[0, 'close'], [.1, 'wide']], { hero: LAMP, quick: 2.6 })(q) + say.beside('Reads with you.', { side: 'left', c: CREAM, from: .8 })(q), { thump: true, music: { energy: 3, chord: 0 }, sound: [['switch', 0]] }),
    // Closer, with the lamp on the right, so the words have the left side to themselves.
    shot('the yawn', 105, q => camera(room, [[0, 'right']], { hero: LAMP })(q) + say.beside(['Yawn,', 'it dims.'], { side: 'left', c: CREAM, gap: .85 })(q), { music: { energy: 1, chord: 3 }, sound: [['glow', 1.1]] }),
    shot('the end', 120, say.end({ name: 'Lull', line: 'The lamp that knows when you are tired.', address: 'lull.example', thing: () => lamp(1), ground: air('dawn', [NIGHT, PLUM, AMBER, CREAM]), glow: AMBER }), { enter: 'fade', music: { energy: 2, chord: 0 }, sound: [['swell', 0]] }),
  ],
});
```

### 3. The kit

Sizes: `wide` 1920x1080, `tall` 1080x1920, `portrait` 1080x1350, `square`. `W` and `H` are the page. Only the light and dark side of things comes from the kit, so build each thing from five to ten parts.

**Things with light on them:** `form.ball(x, y, r, colour)` `form.block(x, y, w, h, colour, round)`, where x and y are its top left corner, `form.cut(d, colour)` for any SVG path, `form.shadow(x, y, w)` where it touches the ground, drawn before the thing, and `form.glow(x, y, r, colour, strong)` for soft light. Never make light from circles in see-through colours: they have edges.
**Ready drawn**, standing on 0,0, so place them with `at(x, groundY, ..., { k })`: `actor.person({ coat, skin: 'light' | 'tan' | 'brown' | 'deep', hair: 'short' | 'long' | 'bob' | 'bun' | 'ponytail' | 'curly' | 'bald', dye, beard: true, hat, scarf, wears: 'coat' | 'hoodie' | 'jumper' | 'dungarees' | 'dress', age: 'child' | 'adult' | 'old', mood: 'smile' | 'happy' | 'laugh' | 'wow' | 'sad' | 'asleep', talk: true, look, left, right, holds, walk: q, sits, how })` is 300 high. They breathe and blink by themselves. `look` is -1 left to 1 right, and they walk the way they look. `left` and `right` are the arms: 0 to 1 lifts one, or `'wave'` `'hip'` `'think'`. `holds` is svg for the right hand, about 80 high at most. Give everybody their own skin, hair, clothes and colour, and change `mood` when something happens. `actor.cat({ c, look, collar, how })` `actor.dog({ c, look, wag, how })` `actor.bird()` `actor.tree({ season: 'blossom' | 'summer' | 'autumn' | 'bare', grown, how })` `actor.house({ lit, how })` `actor.cake({ candles, slices, how })` `actor.cup({ how })` `actor.plant({ grown, glow, how })` `actor.table({ w, how })` `actor.cloud()`. `actor.room({ kind: 'kitchen' | 'living', night, ground })` is a whole furnished room, as large as the page: draw it first, without `at`, and put words over it on a card, `say.card(['two short', 'lines'], { at: 'bottom left' | 'top' | 'bottom', on: colour, c: colour })(q)`. `how: 'lit'` goes with `form`, `how: 'paper'` is cut card. A film about a person shows the person.
**Flat:** `bg(colour)` `box(x, y, w, h, colour, round)` `dot(x, y, r, colour)` `path(d, colour)` `word(x, y, size, text, colour, 'start' | 'middle' | 'end')`. Plain SVG strings work too.
**Place it:** `at(x, y, svg, { k, turn, fade })` puts a group drawn round 0,0 at x, y. `k` is its size and 1 if you leave it out, `turn` is in degrees, `fade` is 0 to 1.
**The camera:** `camera(world, [[0, 'close'], [1, 'wide']], { hero: [x, y, width, height] })(q)`. The number is the second in this shot. `hero` is the middle and the size of your hero as it stands in the world, after `at` has made it larger, and each framing is one word: `close` larger than the page, `whole` all of it, `wide` the whole world, and `left` `right` `top` `bottom` put it on that half and leave the other half free for words. `world` gets the second of the **whole film**, so what has grown stays grown.
**Time:** `q` is the second in this shot. `go(q, start, seconds, curve)` is 0 before it starts, runs to 1, and stays there. Curves: `ease.out` to arrive, `ease.in` to leave, `ease.both` to travel, `ease.snap` for the hero, `ease.line` to drift. `mix(a, b, p)` `clamp(v)` `spring(q, start)` `ripple(i)` `many(n, i => svg)`. **On the beat:** `arrive(q, onbeat(2))` is a spring that is *there* on beat 2 of the shot, so use it for whatever matters most, and write sounds with the same `onbeat(2)`.
**Words:** `say.beside(['One line,', 'and another.'], { side: 'left', c, from })(q)` puts words on the free side, as large as fits, one line after the other. Use it with the camera: hero `'right'` and words `left`, or in a tall film hero `'bottom'` and words `top`. After `'close'` or `'whole'` there is no free side, so no words there. For words that have the page to themselves: `say.rise(text, { x, y, size, c, from, out })(q)`: x is their middle, from and out are seconds. `say.drop` lets them fall, `say.swap('Made for ', ['bakers', 'bands'], '.', { y, size, c })` changes one.
**The end:** `say.end({ name, line, address, thing, ground, glow })` is the whole last shot. `thing` is your hero, round 0,0 and about 300 high from top to bottom. If yours is higher, draw it smaller here with `at(0, 0, hero, { k: .7 })`.
**Air:** `air('dawn' | 'haze' | 'window' | 'spot' | 'edge', [dark, light, second, brightest])(q)` fills the page behind everything.
**More:** `show.count(value, { after })(q)`, `show.scale([{ name, said, size, look: 'sea' | 'gas' | 'rock' | 'star' }, ...], { line: ['two short', 'lines'] })(q)` to pull back from the smallest thing to the largest in true sizes, about 3 seconds for each, `ui.phone(q => svg)(q)` with a screen of 390 by 844 from 0,0, `crowd([q => svg, ...], [[0, 'wall'], [1.5, 'ring'], [3, 'one', { pick: 0 }]], { w, h, count })(q)`.
**A shot:** `shot(name, frames, draw, options)`. 30 frames are one second, so 90 is three seconds. Options: `enter`, how it comes in: `fade` `match` `portal` `whip` `page` `tear` `ink` `melt` `zoom`, or leave it out for a cut, which is best most of the time. `thump: true` for the big moment, and `climax: true` if it is the one the whole film leads to: the sound goes quiet just before it. `music: { energy: 0 to 4, chord: 0 to 6 }`: 0 is silence, 1 is quiet and 4 is everything; chord 0 is home, so the film ends on it. `sound: [[name, second in this shot]]` with `click` `switch` `thock` `whoosh` `swell` `rise` `hit` `glow` `paper` `pencil` `shutter` `splash` `rain` `spoon`, and recordings of real things: `cards` `pages` `book` `blocks` `dice` `leather` `cloth` `steps` `lock` `toggle` `doors`. Sounds only where something is seen to make them, and not the same one every time: `thock` is a keyboard key, so keep it for typing.
**The music:** `tune: { style, bpm, root }` with `cinema` `pulse` `beat` `space` `folk` `lofi` `calm` `velvet` `neon` `rush` `house` `waltz` `jazz` `objects` `found` `typed`. `objects` has no music, only real things touched on each cut, and `found` is a beat played on them. Both take a `kit`: `cards` `library` `workshop` `wardrobe` `street` `table` `controls` `water`. `bpm` is the same number as in `tempo()`. `follow: 1` lets the band play a soft note, in key, whenever something lands on screen: keep it. Leave out `tune` and there are only the sounds.

### 4. Read it once more before you answer

- 4 to 8 shots, 10 to 20 seconds, of clearly different lengths. The last one has 105 frames or more.
- `close`, then `wide`, then on one half. Never the same framing twice in a row, and at least one `wide`, so the place is seen.
- Nothing grows, opens or lights up again after a cut.
- The hero is large. In the widest shot it is a third to a half of the height, and no third of the page is empty.
- A word never lies on the hero. The camera puts it on one half, and the words are on the other.
- As a black shape, would you still know what the hero is? A plant has stems and leaves, and a bell has a clapper. Three balls are three balls.
- One idea in a shot. A line stays for .3 seconds for each word in it, and never less than .7 seconds.
- The first frame is already a picture, something moves in the first half second, and the first shot has sound.
- Never: labels in the corners, counters, progress bars, a headline beside a card, three one-word sentences, "Introducing".
- Read your line about the obvious film. If yours is still close to it, change the idea and not the colours.
- Your own names are long (`LAMP_X`, not `x`), because the kit already uses short ones.
