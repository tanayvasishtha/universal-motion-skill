# The sound library

Fourteen finished pieces, ten seconds each, all written for one launch film. The film went with the keyboard. Each of the others is right for something else.

| listen | what it is | its code |
|---|---|---|
| [keyboard crisp](keyboard-crisp.mp3) | a mechanical keyboard types a launch film. No music | [keyboard.mjs](keyboard.mjs) |
| [keyboard warm](keyboard-warm.mp3) | the same hands on a rounder keyboard | [keyboard.mjs](keyboard.mjs) |
| [daylight](daylight.mp3) | warm chords that breathe, an easy groove, a tune of five notes | [modern.mjs](modern.mjs) |
| [signal](signal.mp3) | machines being polite: a low pulse, round blips, then it opens | [modern.mjs](modern.mjs) |
| [first light](first-light.mp3) | slow light, a heartbeat, a few piano notes | [modern.mjs](modern.mjs) |
| [boardroom](boardroom.mp3) | grand piano and low strings over a clean club beat | [techno.mjs](techno.mjs) |
| [glass tower](glass-tower.mp3) | one dark chord with a long echo, and a bass that rolls | [techno.mjs](techno.mjs) |
| [skyline](skyline.mp3) | a fast, soft pattern that opens slowly | [techno.mjs](techno.mjs) |
| [variations](variations.mp3) | one small theme, dressed differently every few seconds | [classical.mjs](classical.mjs) |
| [midnight](midnight.mp3) | a piano that races up and lands, again and again | [classical.mjs](classical.mjs) |
| [storm](storm.mp3) | bows that never stop while the top note sinks | [classical.mjs](classical.mjs) |
| [one note](one-note.mp3) | one piano note for each picture | [simple.mjs](simple.mjs) |
| [still water](still-water.mp3) | a piano that flows, and strings behind it | [simple.mjs](simple.mjs) |
| [harp](harp.mp3) | a harp opens each chord like a hand | [simple.mjs](simple.mjs) |

Use them as they are, in anything, under the MIT licence of this repository. Better: open the nearest one, change it, and make it again.

```
node ../engine/audio.mjs make modern.mjs daylight      # out/daylight.mp3, .wav and a picture of it
```

In a film, copy the file into the film's folder and write `music: { file: 'daylight.mp3' }`. The music runs at 120 beats a minute, and `modern.mjs` at 96, so call `tempo()` with the same number.

Every note here is our own. How they were found is in [steal.md](../references/steal.md).
