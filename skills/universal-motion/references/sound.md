# Sound

Half of what people feel comes from here. The film conducts and the band follows, so write the music to the story, shot by shot. The music is made in code and the recordings are public domain, so there is nothing to license.

## 1. Find the idea

Before you pick a style, ask what the sound can do that the picture cannot. One idea is enough, and it should be easy to say:

- The video is on mute, so the music is muffled until the tool opens (`examples/tour`).
- A button turns off the music in the house, and the film's own music stops (`examples/goodnight`).
- The sea covers the page and the tune carries on under water (`examples/tidewise`).
- The question ends one note short of home. The answer plays the same tune and takes the last step (`examples/sky`).
- Eight planets, eight notes: one octave (`examples/sunlight`).
- Everything goes up in pitch, except the bun that costs the same (`examples/pennybun`).
- One melody through four seasons. In winter only the piano knows it (`examples/bench`).
- Every word sounds like what it says (`examples/words`).

Stuck, or do they love a song you cannot use? `references/steal.md` is the way from there to something new.

## 2. Pick the band

```js
film({ tune: { style: 'folk', bpm: 104, root: 208 } })
```

| style | feels like | good for | speed |
|---|---|---|---|
| `neon` | electric, opens like a door | reveals, technology | 110 to 124 |
| `pulse` | bright and even | product films | 108 to 122 |
| `house` | late, stylish, simple | fashion, design, modern brands | 116 to 124 |
| `rush` | hard and fast, a kick that is the bass, everything ducks under it | drops, quick cuts, tech with an edge | 140 to 160 |
| `drive` | a heartbeat, low strings that never stop | edits, tension | 100 to 130 |
| `cinema` | strings in a great hall, huge drums | stories, trailers | 72 to 100 |
| `beat` | broken drums, deep sliding bass | moving words, sport | 84 to 112 |
| `space` | far voices and small bells | facts, numbers, wonder | 80 to 104 |
| `lofi` | warm electric piano, a dusty record | explainers, tutorials | 72 to 88 |
| `calm` | a felt piano in a quiet room | mood, wellness, homes | 66 to 84 |
| `velvet` | a felt piano with room between its notes, over a warm chord that breathes. No drums, nothing high | night, glass, cars, homes, anything that should feel expensive and quiet | 70 to 84 |
| `folk` | plucked strings, feet on wood | people, craft, seasons | 92 to 116 |
| `waltz` | a small carousel, three beats to the bar | shops, sweets, charm | 130 to 180 |
| `jazz` | a walking bass, brushes, vibraphone | dry humour, clever titles | 116 to 150 |
| `chip` | an old games machine | pixel films, jokes | 126 to 160 |
| `mallet` | one note on each cut | still marks, quick cuts | follows the cuts |
| `typed` | no music: a mechanical keyboard types the film, with silence between the keys | launches, tools, icons, quick clean cuts | follows the cuts |
| `objects` | no music: recordings of real things, cards, books, wood, locks, leather, and a door closes | launches with places and things in them, cars, homes, tools, anything that should feel made well. **The first choice when there is no music** | follows the cuts |
| `found` | a beat played on those same real things, with a plucked bass under it | launches that need to move but not to sing, modern products, sport, food, craft | 96 to 124 |
| `none` | effects only | when the pictures are enough | |

`root` is the home note in Hz: lower is heavier. `mood: 'dark'` or `'bright'` changes the scale. `chords: [0, 5, 3, 4]` are steps of the scale, one for each bar. `room` is `dry`, `room`, `hall` or `sky`. `air: false` leaves out the cymbals and the hiss that rises before a hit. Call `tempo()` with the same speed, so the cuts land on the beat.

### No music at all

Some films are better without a band. When someone says the music is too much, or calls every tune cheap, stop writing tunes. Build the soundtrack from real things that belong to the film.

```js
tune: { style: 'objects', kit: 'library' }                        // each cut is a real thing, recorded
tune: { style: 'found', kit: 'table', bpm: 112 }                  // the same things play a beat. bass: false leaves only them
```

**A kit is a cast that belongs together.** Pick it from what the film is about. Without `kit` every film gets one of its own, so two films do not sound alike.

| kit | what you hear | for |
|---|---|---|
| `cards` | cards, chips, dice, a book closing | games, money, choices, quick lists |
| `library` | pages, wood blocks, books, a door | documents, writing, learning, law |
| `workshop` | tools, wood, locks, a door | tools, developers, building, repairs |
| `wardrobe` | cloth, leather, a clasp | fashion, bags, travel, homes |
| `street` | footsteps, locks, switches, doors | places, delivery, cars, night |
| `table` | wood blocks, dice, chips | food, family, calm products |
| `controls` | switches, locks, a door | apps, settings, machines, cameras |
| `water` | drops, wood, a cup | drinks, baths, weather, care |
| `garage` | a ratchet, hammers, a catch, a heavy crate | builders, cars, developers, anything fixed or shipped |
| `desk` | a packet opened, a drawer, switches, a book, a watch | offices, files, planning, writing |
| `pocket` | coins, keys, leather, a lock | money, travel, phones, everyday things |
| `dealer` | cards, chips, coins, a shuffle | choices, offers, games |
| `dice` | dice that rattle and land, wood, a crate | luck, risk, startups, games |
| `driver` | a seat belt, leather, a catch, car doors | cars, delivery, travel |
| `watchmaker` | a watch, a small ratchet, switches | time, detail, craft, settings |
| `kitchen` | glasses, a cup, wood, a drawer | food, homes, mornings |
| `quarry` | pebbles, twigs, steps, hammers | outdoors, sport, ideas with weight |

`cast` changes who plays what: `{ kit: 'library', cast: { big: 'blocks' } }`. `word` is the name: it is set down letter by letter, `from` seconds into the last shot. `say: 'syllables'` says it instead, one touch for each syllable.

**Choose by ear, not by name.** `motion.mjs takes my-film` puts five soundtracks under the same picture, in `out/takes`: its own kit, its own kit with other hands, and the kits that differ most from it. `takes my-film 8` makes eight. Give them to the person, let them pick, and write down what it says: `kit: 'desk'`, or `take: 2`. Nothing is rendered again, so it is quick. **Do this whenever somebody says the sound is boring, or cannot say what they want.**

**What the engine already does for you, so leave it room:**

- **No cut is only hit.** Between plain touches comes one that is played another way, and never the same way twice in a row. `ways: false` keeps every touch plain.

| way | what happens | needs |
|---|---|---|
| pair | out and back, like a switch | a shot over a third of a second |
| stack | two things at once, one a hair behind the other | nothing |
| run | three small ones hurry into the cut | half a second in front of it |
| slide | it is pulled into place and stops on the cut | .6 seconds in front of it |
| drop | something small is let go: it lands on the cut, lands again, softer and quicker, and lies still | a shot over .6 seconds, and something small |
| flow | cards are shuffled, or dice rattle, and land on the cut | .8 seconds, and a kit that has it |

- **One moment is the biggest,** with a second, lower body behind it. The engine takes the shot with `climax: true`, else one with energy 4, else the last `thump` before the end. Big moments are run into by three light touches.
- **No touch is ever a copy.** The engine strikes the recorded thing again in another place, so each of its own tones comes out a little louder or softer, and a hard touch is also a sharper one. `fresh: false` plays the recordings as they are, for the whole film in `tune` or for one sound. A take you ask for by number is never changed.
- **It does not bite.** What sticks out around 3 kHz is turned down.
- **Another film, another table.** The kit and the hands come from the name in `word`, so two films do not sound alike, and one film always sounds the same.

`feel: 'phrase'` is for quiet, slow, spoken films. It is softer, no two touches are equal, the cut in front of the biggest moment is left silent, large things settle after they land, the name is said in syllables, and whatever rings is moved to a note that fits `root`. For a launch or anything quick, leave it out: the plain feel is crisper.

### Think of a sound as a thing and what happens to it

People who sell sound libraries sort them this way, and it is a good way to think. First the material: wood, metal, paper, leather, glass, stone. Then what happens to it. Most dull soundtracks use one column of this table, the first.

| hit | handled | pulled | torn or cracked | works like a machine |
|---|---|---|---|---|
| `book` `blocks` `hammer` `crate` `doors` | `coins` `keyring` `chips` `leather` | `drag`, `drawer`, `cards` | `packet` `twig` | `ratchet` `lock` `catch` `buckle` `watch` `toggle` |

A film with four sounds from four columns feels rich. A film with four sounds from the first feels like somebody hitting a table. Two more habits worth stealing: **put the loudest part of a sound on the cut, and not its beginning** (the engine does it for every recording), and **do not give every cut a sound**.

A band gets the same treatment. When no shot says anything about its `music`, the engine writes the shape itself: small, growing, a held breath, one opening, a soft landing. Your own numbers are always better, because you know what the film is about.

**One sound on everything is the fastest way to tire people.** A keyboard is right for a film about typing, and wrong as a habit. If the last film you made was typed, this one is not. `render` and `sound` say so when one sound does most of the work.

#### A keyboard, when the film is about typing

```js
tune: { style: 'typed', touch: 'crisp', word: 'Universal Motion', from: .4 }
```

Every cut is a key, every `thump` is the space bar, and `word` is typed under the name in the last shot, `from` seconds in. `touch: 'warm'` is rounder. Add keys where something else is pressed: `['thock', 1.2]`. A number that runs up is `['thock', 0, { run: 14, time: .4 }]`, with `['thock', .4, { gain: 1.2, big: 1 }]` as it lands.

- **Keep it dry.** Long echo and air between the knocks sound like breathing. Leave out `whoosh`, `wind` and `rise`.
- **Light, light, heavy.** If every key is as strong as the next, none of them lands. Save the space bar for about one cut in four.
- **A knock is not a drum.** The sound of a key is between 500 and 4,000 Hz and is over in a twentieth of a second. With deep bass under it, it turns into a cheap boom.

### Taste: cast the sounds like actors

One sound on every cut is a metronome. In a film with taste each sound belongs to something in the picture, and you could tell with your eyes closed what it is made of, how large it is and how far away.

```js
tune: { style: 'objects', cast: { first: 'door', cut: 'key', big: 'door', end: 'door' }, word: 'Lastbus', from: 1.5 }
shot('from above', beat(5, 6), draw, { music: { of: 'stone', far: .55, size: .35 } })
```

| | |
|---|---|
| `['knock', t, { of, size, hard, far }]` | One touch. `of` is `wood` `stone` `metal` `glass` `card` `leather`. `size` 0 is a coin and 1 a table. `hard` 0 is a fingertip and 1 a nail. `far` 0 is in your hand and 1 across the street |
| `['book', t, { size, far, pitch, pan, long }]` | A recording of a real thing: `cards` `pages` `book` `blocks` `dice` `chips` `leather` `cloth` `steps` `lock` `tools` `toggle` `doors` `cup` `drops` `ratchet` `coins` `keyring` `glasses` `pebbles` `drawer` `buckle` `watch` `packet` `catch` `hammer` `hinge` `crate` `twig`. Each has several takes and never plays the same one twice in a row. `size` over .6 is a heavy one. `long: .08` cuts it short, for runs. Leather and some doors creak before they land: `clean: true` leaves that out, for a hit that has to come out of silence |
| `['shuffle', t, { lead }]` `['rattle', t, { lead }]` | A movement that **lands** on `t`: cards shuffled, dice in a hand. It is heard for `lead` seconds before it, .7 when you do not say, and grows. The dry way to build up to something |
| `['drop', t, { of, gap, stretch, keep }]` | A small thing is let go and **lands** on `t`, then bounces until it lies still. `of` is any recorded thing, `gap` the seconds to the second landing, `stretch` how much shorter every wait is, `keep` how much force is left each time |
| `['tumble', t, { of }]` | It rolls: the knocks come slower and slower until it rests |
| `['own', t, { file: 'my-door.mp3' }]` | Your own recording, from the film's folder. The best sound there is, because nobody else has it |
| `['drag', t, { of, time, size, pan }]` | Something is pulled over a surface for `time` seconds, and stops with a touch. It gets closer and louder while it is fast, like the thing on screen. `of` is any real thing: `leather` and `blocks` are heavy and soft, `cloth` and `pages` light, `steps` rough. `pan: [-.5, .5]` crosses the page, `stop: false` leaves out the end. **Use it wherever you would have reached for a whoosh** |
| `['latch', t]` `['door', t]` `['wheels', t]` | Things made of several touches: a clasp, the door of a good car, two pairs of wheels over a joint in the road |
| `['fall', t, { size, far, pan }]` | Something enormous comes down: weight, the ground that gives, then pieces that keep falling. Once or twice in a film. `of` as in `knock` |
| `cast` | Who plays the cuts, the big moments, the first and the last. `'key'` is the mechanical keyboard, so keys and things can share a film |

Five decisions, in this order:

1. **What is it made of?** A bus door is a latch, a kerb is stone, a shirt is leather. If you cannot say, leave the cut silent.
2. **How large, and how far?** The camera answers this. From a rooftop the same bus is duller, softer and has more street around it. Set `far` from the height of the camera and every cut sounds like another place.
3. **Who leans?** Strong, soft, middle, soft. Two equal hits in a row are a machine.
4. **What is the largest thing?** It is heard once or twice, on the big moment, and nothing comes near it in weight. What runs into it gets quicker and louder, and after it there is nothing.
5. **What can go?** Take out one sound in three. The ones left get better.

It stays dry and short on purpose: nothing here rings like a bell, breathes like air or booms like a trailer.

### What they never want to hear

People know what they hate long before they know what they want. When somebody says "no airy sounds" or "it hurts", write it down once and the engine obeys, in this film and in every one after it:

```js
tune: { style: 'objects', never: ['air', 'boom'] }
```

Or one line in `taste.md`, beside the film or in the folder above all of them:

```
never: air, boom, high
```

| | takes away |
|---|---|
| `air` | whooshes, risers, wind, whispers, cymbals, shakers and brushes |
| `weather` | rain, sea, waves, wind |
| `boom` | trailer hits, thunder and deep bass, and everything under about 110 Hz |
| `high` | bells, shimmer, dings, ticks, birds and coins, and it softens the top of everything else |
| `keys` | the mechanical keyboard and typing |
| `games` | coins, jumps and zaps |
| `music` | every band. Real things play instead |

Nothing takes the place of a sound that was left out, and `render` says which ones those were. If the picture needs one there, choose something they do like.

## 3. Conduct it, shot by shot

```js
shot('dark', beat(0, 4), draw, { music: 1 })
shot('it opens', beat(4, 8), draw, { music: { energy: 3, chord: 5, muffle: [300, 20000, .8] }, thump: true })
```

| | |
|---|---|
| `energy` | 0 silence, 1 held notes, 2 bass and tune, 3 drums (the normal one), 4 everything. `music: 1` is short for it |
| `chord` | A step of the scale. It changes **on the cut**, which is what makes a cut feel meant. A list shares the shot: `[5, 3]` |
| `muffle` | The highest pitch let through, in Hz. 250 is under water or behind a door. `[250, 20000, .8]` opens it in .8 seconds |
| `bend` | The whole chord climbs or sinks, in semitones: `7`, or `[0, 7, seconds]` |
| `stop` | The last part of the shot, in seconds, is dead silent. Even the echo is gone, and the picture hears nothing either, so it holds still |
| `volume` | 1 is normal. Also `[from, to, seconds]` |
| `lead` | A tune for this shot (below). `null` keeps the film's own tune out |
| `style`, `mood`, `key` | Another band, another scale, or this many semitones up, for this shot |

**Draw the shape first.** Write one number for each shot, such as `1 1 2 0 4 3 2`, and look at it. A flat line is a loop. A good one has a low start, a real silence or near silence just before the big moment, one 4, and a soft landing.

`{ thump: true }` is a hit on the cut. The drums hold their breath before it, a chord swells into it, and the bar begins again there. After silence there is no swell, only the hit.

**The drop.** This is how the hardest launch films are built, and it takes six shots:

```js
shot('hold', 24, draw, { music: { energy: 1, volume: 1.6 } })                                    // one low chord
shot('hit', 24, draw, { thump: true, music: { energy: 1, volume: 1.8 } })                       // a hit, and the chord hangs
shot('climb', 24, draw, { music: { energy: 2, chord: 5, bend: [0, 9, .6], stop: .18 } })        // everything rises, then nothing
shot('roll', 24, draw, { music: 0, sound: [['roll', .76, { time: .72 }]] })                     // drums run into the next hit
shot('say it', 78, draw, { thump: true, music: { energy: 1, muffle: [12000, 900] } })           // space for one sentence, then { stop: .2 }
shot('drop', 24, draw, { thump: true, music: 3 })                                               // a new picture on every beat
```

Later let the bass fall away for four beats, climb again with `bend: [0, 5]`, stop for a tenth of a second, and drop once more at energy 4. **The picture goes black where the sound stops.** The silence is what makes the drop hit, so never fill it.

**Ask in silence, answer on the first beat.** The strongest opening for a launch, and the cheapest. Two seconds with no music at all: only one small real sound for each word of a question. Then everything starts at once, on one frame: the band, the largest picture, the first colour. People turn a film up when it is quiet, and then it begins.

```js
shot('the question', beat(0, 4), ask, { music: 0, sound: [['cards', 0], ['cards', .48], ['book', .97, { size: .8 }]] })
shot('the world', beat(4, 12), world, { enter: 'blocks', thump: true, music: 3 })
```

Take the floor away **once** more, in the middle, for the thing they have to read or understand: `energy: 1, muffle: 2600` for three or four seconds. Bring it back on the next large picture. Loud, thin, loud is the whole shape, and it is felt by people who could not say why.

**The even bed.** For a film with words or voices over real clips, do the opposite: `calm` or `cinema` at energy 2 from start to end, no drop, one swell near the close, and small true sounds under each clip. The words are the drums.

**In a major scale**, chords 0, 3 and 4 are bright, 1 and 5 are tender, and 4 wants to go home to 0. **In a minor scale**, 0 and 3 are dark, 2 and 5 are hope. End dark films on 2 or 5 and they end with light. Put the best chord change on the best cut.

## 4. Write a tune

```js
tune: { style: 'folk', bpm: 104, lead: { play: 'flute', line: '4 . 5 7 - . 5 4' } }
```

Each mark is half a beat. A number is a step of the scale (0 is home, 7 is home an octave up), `-` holds the note, `.` is a rest. Four to eight notes that can be hummed are enough. Move mostly by neighbours, with one jump. Leave rests. Say it once, then bring it back at the end, changed. A question stops on 1, 4 or 6. An answer ends on 0 or 7.

## 5. Let the picture play

```js
{ sound: [['wind', 0, .5], ['box', .4, { note: [7, 5, 4, 2], gap: .15 }]] }   // name, seconds into the shot, loudness or options
```

**Any instrument can be played by something on screen**, always in key: leaves fall as falling notes, dots land as a rising run. Work the times out from the same numbers the drawing uses: `HITS.map(t => ['box', t, { note: 7 }])`. `note` is a step of the scale, or a list. `tone` is a note of the chord playing at that moment, so it always fits. Also `gap`, `time`, `gain`, `octave`, `pan` (-1 to 1) and `echo`. These play even when the music is at 0.

- **Instruments:** `piano` `keys` `mallet` `vibes` `bell` `box` (music box) `string` (plucked) `flute` `pluck` `pulse` `bow` (short strings) `strings` `choir` `brass` `saws` `pad` `bass` `sub` `upright` `triangle`
- **Drums:** `kick` `slam` (a kick that is the bass) `snare` `clap` `snap` `hat` `shaker` `brush` `rim` `wood` `tom` `taiko` `stomp` `crash`
- **Moves:** `whoosh` `rise` `swell` (a chord backwards, ends on the moment) `roll` (drums that run faster into the moment) `hit` `slide` (a tone that travels from the first note to the last) `paper` `pencil`
- **Real things, recorded:** `cards` `pages` `book` `blocks` `dice` `chips` `leather` `cloth` `steps` `lock` `tools` `toggle` `doors` `cup` `drops`, and `own` for a file of yours
- **Things:** `click` `switch` `thock` (a mechanical key) `notch` `typing` `tick` `clock` `shutter` `ding` `shimmer` `spoon` `creak` `horn` `glow` (light, as a chord)
- **Weather and water:** `rain` `sea` `wave` `splash` `deep` `wind` `thunder` `fire`
- **Living:** `birds` `crickets` `wings` `step` `whisper`
- **Games and dust:** `coin` `jump` `zap` `burst` `crackle`

**Which one?** Start from what happens on screen. Lengths are how long you really hear it.

| on screen | reach for | how it is |
|---|---|---|
| a button, a small choice | `toggle`, or `click` | .1 s, a real switch. `click` is lighter and brighter |
| a light, a lamp, a setting | `switch` | .06 s, firmer, a real thing under a finger |
| a value steps, a row lights up, a thing snaps into place | `notch` | .03 s, soft and low. The one that can be repeated |
| a word lands, a card arrives, a cut in a film with no music | `blocks` `book` `cards` `leather` | .1 to .3 s, dry and warm. Change it when the picture changes |
| typing, and only typing | `thock` | .13 s, a mechanical key |
| light spreads, a sun, a reveal that should feel kind | `glow` | 3 s, a warm low chord that opens slowly and is loudest after 1.6 s, so start it early |
| something large arrives | `hit` | 1 s, almost all bass. Small speakers lose it, so put `doors` or `book` with it |
| the breath before something large | `swell`, or `rise` when it should be tense | 1 to 2 s, warm for `swell`, airy and sharp for `rise` |
| a thing grows, sinks or is dragged | `slide` | as long as the move, so give it the same `time` |
| a sheet, a page, a card | `pages`, `cards` | .1 to .4 s, dry |
| something is done, somebody is there | `ding` | 1 s, round and clear. Once in a film |
| magic, glass, a star | `shimmer` | 1.4 s, bright. Once in a film |
| a cup, a glass, a toast | `spoon` | .7 s, small and high. Keep it soft |
| old wood, a door, a joke that takes its time | `creak` | .9 s |
| feet, something put down | `step` | .1 s, dull and near |
| a machine or a ship, far away | `horn` | 1.8 s, low |

Something passes fast? `whoosh` is right once, at most. On every cut it is the sound of a template.

Any small sound can run: `['notch', .1, { run: 6, time: .6 }]` is six of them, closer and louder towards the end, for a number that counts up or a dial that turns.

The drummer plays a short turn at the end of every fourth bar. `without: ['fill']` on a shot leaves it out.

`whoosh` peaks on the moment you give, and `rise`, `swell` and `roll` end on it. Weather, `typing`, `pencil`, `clock` and held notes last until the shot ends, unless you give a `time`.

## 6. The picture hears the music

The other way round is just as easy, and it is the strongest kind of sync there is. The whole soundtrack is made first, so a drawing knows every note, also the ones that have not played yet.

| | |
|---|---|
| `hear.hit('kick')` | 1 at the hit, then it falls. `hear.hit('kick', 14)` is short and hard, `3` is slow and soft |
| `hear.until('snare')` | Seconds to the next one, so a thing can set off early and **arrive** on it |
| `hear.since('snare')` | Seconds since the last one |
| `hear.swing('kick')` | 0 on each hit, 1 halfway between. A ball, a jump, a pendulum |
| `hear.count('snare')` | How many since the shot began. A new picture, word or colour on each |
| `hear.pitch('tune')` | 0 for the lowest note of the film, 1 for the highest. A line that draws the melody |
| `hear.level('low')` | How loud it is, 0 to 1: `low` `mid` `high` `all`. For things that breathe |

Names are `kick snare clap hat bass sub chord tune hit`, any instrument, and any effect you wrote yourself. Join two with a space: `'kick snare'`. In their own song the engine listens for three: `kick`, `snare` and `hat`, which are the low, middle and high hits.

- **One thing listens at a time.** If everything jumps, nothing does. Give the kick to the picture and the snare to the word.
- **Match the size.** A soft note moves a thing two pixels and a slam moves the camera.
- **Things that travel need `until`.** Something that starts to move on the beat arrives late. `1 - clamp(hear.until('kick') / .25)` starts a quarter of a second early and lands on it.
- **Leave some notes alone.** Three hits seen and one only heard is better than four seen.

`MOTION sync my-film` measures it. 20 ms or less is tight, and over 45 people start to feel it. Strings and voices open slowly, so the engine starts them early by itself, and the chord is there on the cut.

### And the band sees the picture

```js
tune: { style: 'lofi', bpm: 92, follow: 1 }
```

The engine knows when each thing on screen is there, because `go`, `spring` and `arrive` tell it. With `follow` the band plays a soft note of the chord at that very moment, a row of things climbs, and nothing is added where you wrote a sound or a silence yourself. `.5` is only just heard, `1` is normal. With `typed` or `none` it is a small tick. Leave it out of films with an even bed, or when the drums already do the work.

**Arrive, do not depart.** People feel the moment a thing is there, not the moment it sets off, and a spring needs a fifth of a second. `arrive(q, onbeat(3))` leaves early and is there on beat 3. Write the sound with the same `onbeat(3)`, and the two are one event.

| | |
|---|---|
| `arrive(q, when)` | A spring that is there at `when` |
| `onbeat(n)` | The second in this shot of its nth beat. `.5` is between two |
| `surge(q)` | Time that rushes on each beat and coasts between. For a camera, a road, a wheel: `draw(surge(q))`. `{ per: 2 }` is every second beat |
| `freeze(q, [when])` | The picture stands still for three frames, then catches up. For the one hit of a film |

**Words too.** A word in `say.rise` needs .32 seconds to climb, so give it `from: onbeat(2) - .32` and it stands there on beat 2. Put a soft note under it with the same `onbeat(2)`. Both films with `velvet` do this for every line.

**A row on the half beats.** Cards, names, stops: `gap: onbeat(.5)`. Six things in three beats are heard as a phrase, and six things in a third of a second are one blur.

**Is it better than luck?** With a hat on every eighth, a third of all moments are near some sound without anybody trying. `MOTION sync` says how many moves are in time and how many would be by luck. A film where both are 60% has music, but no timing. Good ones are above 80%, and well above luck.

## 7. Easy on the ears

The ear is most sensitive between about 1,500 and 6,000 Hz, and too much there is what makes people turn a video off. The engine softens that range when it sticks out, and `listen` warns when a shot is still sharp. If it does:

- Fewer bright things at once: claps, shakers, music boxes, bells and strummed strings add up.
- `soft: 1` on a tune or an instrument, or `muffle: 6000` on the shot.
- Do not repeat one small click or tick more than about four times.
- Let sound ring over a cut. Everything stopping at every cut is tiring, and one real silence is worth more.

## 8. Look at it

You cannot hear, so look:

```
MOTION sound my-film      new sound under a rendered film, in seconds
MOTION takes my-film      five soundtracks under the same film, to pick from by ear
MOTION listen my-film     out/listen.png: the film, its loudness and every pitch, with a line on each cut
```

Read the picture from left to right with the film above it. The big moment should look like one. When something falls on screen, a line should fall below it. A silence is black. Then read the table and answer every `LOOK`. Turn things by their numbers, and do at least two rounds.

For a film without music it also listens for taste, as far as that can be measured: does anything lean, is the loudest hit the moment the film is about, does it come out of silence, does the film hold its breath once, is it a person who plays or a metronome? All of them can say `ok` and it can still be dull. None of them replaces a person who listens.

## Rules

- **Only sound what people can see.** A press clicks and a wave breaks. An effect with no cause is noise.
- Three effects in a shot at most, one of them loud. The same effect three times in a film is a habit.
- One silence in every film.
- High, sharp sounds tire people quickly. Keep `birds`, `crickets`, `tick` and `coin` under 1.
- Levels are mixed for you: energy is always heard, and every film ends up as loud as video sites play. Do not turn things up to be noticed.
- Their own song: `music: { file: 'song.mp3', from: .62, effects: .6 }`. Things on screen still play over it, so set `root` to its key.

`MOTION sounds my-sounds` writes every style and effect as a file, and `sounds/` has fourteen finished pieces with their code. To write music on its own, without a film, use `node engine/audio.mjs`. At the end, ask them to listen once: only a person can say if it is good.
