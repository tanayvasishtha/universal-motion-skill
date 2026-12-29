# The manifesto edit

Founders, rockets, chips, a hard drop. Thousands of these are made every week and most are the same: famous faces, slow motion, a quote in capitals. The good ones hold a belief you could write on a wall, and the cut itself says it. Two that work and look nothing alike: `examples/faster/film.js`, where the world speeds up, so the shots get shorter, and `examples/permission/film.js`, where the belief is in the spelling and the words are as large as buildings.

## Find the belief, then make the edit prove it

1. **One sentence somebody could argue with.** "Progress is speeding up." "The best engineers are leaving for hardware." "Nobody should wait nine years for a train line." Not "innovation matters".
2. **Then ask how a film could be that sentence, and not only say it.** Speeding up: every shot is shorter than the last. Too much waiting: one shot that never ends while the years count up. Built by hand: every picture is assembled on screen. Stop asking for permission: PER falls off the word and MISSION is left. This is the whole idea, so stay here until you have it.
3. **Collect true things.** Dates, firsts, numbers, names of machines. Check each one and write down where it came from. Say "c." when a date is a guess. One wrong year is what the replies will be about.

## Order

| part | about | job |
|---|---|---|
| Statement | 3 s | One object, alone in the dark, almost still. One small word. Low drums, far apart |
| Case | 6 to 10 s | One thing and one word for each shot, each a little shorter than the last. The word is always in the same place, so the eye never hunts for it |
| Breath | 2 to 3 s | The biggest, quietest picture. `music: 0`, three piano notes. This is the shot people remember |
| Climb | 2 s | Two short shots. The chord bends up, the drums roll, then a tenth of a second of nothing |
| Drop | 6 s | Everything returns, faster than it can be read, with one huge word |
| Landing | 2 s | Black. A dot, a heartbeat, one plain line |
| Name | 4 s | A poster with light in it. The first and only colour of the film arrives here |

## Two looks

**Colour and sun: the words are the place.** Stone letters as large as buildings, a new light on every cut, one small person. Bright, quick to make, and it needs no machines and no history. Everything about it is in `monument.md`. Its order: refusals (one a second), the endless row, the word that matters, silence, the word breaks, the drop, one person and the sun. **Start here if you are not sure.**

**Black, white and machines.** For history, engineering and progress:


- **Black, white and grain.** Five greys: `ramp: ['#050506', '#1b1b1e', '#66656a', '#c4c3c7', '#f6f5f2']`, `hard: 1`. It makes a painted wheel and a real rocket belong to the same film, and it makes the one colour at the end feel like sunrise.
- **One thing in each picture**, big, against nothing. If it cannot be named in a quarter of a second at the size of a phone, it is too much.
- **Real machines have joints.** A crank, a rod and a piston that really drive each other are worth more than ten glowing shapes. Look up how it works, then draw that. `studio()` lights it.
- **The word is small.** Under the object, wide letters, the year below it. Then in the drop it is huge, once.
- **A page inside the letters:** `<mask>` a picture with the word on a white page, for one beat in every four. It is the strongest cut in the style, so do not use it on every beat.

## The drums turn the pages

Do not write the cuts of the drop by hand. Ask the music:

```js
shot('drop', beat(39, 47), q => {
  const n = hear.count('kick') - 1, picture = ALL[n % ALL.length](1 + hear.since('kick'));   // a new picture on each kick
  return at(W / 2, H / 2, `<g transform="translate(${-W / 2} ${-H / 2})">${picture}</g>`, { k: 1.06 + .16 * hear.hit('kick', 9) });
}, { thump: true, loose: true, music: { energy: 3, chord: [0, 5] } })
```

And give every machine something to do on the beat: the lamp burns up on the kick, the piston is home on it, the metal type jumps. See **The picture hears the music** in `sound.md`.

Use `rush` or `drive`, 140 to 160, `mood: 'dark'`. Early on there are only single low drums. Count the energies before you draw: `1 1 2 2 2 0 2 2 3 4 0 2`.

## With real clips and real people

- **Only clips they shot, bought or may use.** Interviews, keynotes and other people's edits belong to somebody. Launch pads and old machines are easier: space agencies and national archives share a lot, and each clip has its own terms, so read them and keep the link. Never say a clip is free when you have not checked.
- **Only words the person really said**, in the order they said them, with the source written down. Never cut two sentences into a new one, and never make a voice or a face say something. If they ask for that, say no and offer the same idea without the person.
- **Do not make it look as if somebody backs the product** when they do not. A famous face beside a logo says "endorsed". Machines, places and hands say what you mean without that.
- **Argue for something.** Aim it at a problem and not at a group of people. Leave out flags as decoration, uniforms, salutes and marching crowds: they turn "we can build this" into something else, and nobody remembers the product.
- Put clips through `footage(name, { ramp, hard: 1 })` with the same five greys as the painted shots. A wide shot, then a hand, then a face reads better than three faces.
- Words from a speech can be set by hand: one short line at the bottom, one `word()` for each word, the current one bright and the others at 40%.

## Never

A quote in capitals over a face, "they laughed at us", a lone wolf, a lion, a chess piece, a ticking clock, code raining down, a globe with blue lines, "the future is now", or any number nobody can check.
