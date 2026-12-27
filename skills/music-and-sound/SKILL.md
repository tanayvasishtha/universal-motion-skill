---
name: music-and-sound
description: "Makes music, sound effects and sound logos in code, on their own or under a video, and finds ideas by taking apart what already works and turning it into something new. Use when someone wants a soundtrack, background music, a jingle, a sound logo, keyboard or interface sounds, sound design for a launch video, a new sound under an existing film, or says the music is boring, cheap, sharp, childish or wrong. Also use when they name a song or a brand and want that feeling without copying it. Gives WAV and MP3 with nothing to license. Needs Node 22 and ffmpeg."
---

# Music and sound

A sound studio in code: twenty instruments, fourteen drums, forty effects, four rooms, a mix engineer and a pair of ears. It works on its own, and it shares one engine with the video skills. That engine is in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

`AUDIO` below stands for `node ../universal-motion/engine/audio.mjs`. Paths are from this skill's own folder.

**Start with this question:** what should somebody feel, and what must it never sound like?

## 1. Steal like an artist

Read `../universal-motion/references/steal.md`. It is the method: three sources that are strangers to each other, one thing kept from each, turned at least twice, and one thing that only this film has. If they have a song they love, study how it is built:

```
AUDIO read song.mp3
```

You may take its speed, shape, weight and space. Never its notes, its hook or its recording. If they ask for a copy of a known song, say no to the copy, and offer what they love about it.

## 2. Decide what kind of sound it is

| they want | make |
|---|---|
| to feel something | music: `new` below, or start from a file in the library |
| to believe the picture | effects that belong to what is on screen, and silence |
| to be remembered | a sound logo: two to five sounds, under two seconds, at the end of everything they make |
| it under a film from this repository | write it in `film.js`. Read `../universal-motion/references/sound.md` |

When nobody can agree on the music, try none. One real thing from the screen, and silence around it, often says more.

## 3. Make three, far apart

```
AUDIO new my-sound.mjs            a track to start from, with room for the three sources at the top
AUDIO make my-sound.mjs           out/<name>.mp3, .wav and .png for every track in the file, and what to fix
AUDIO make my-sound.mjs "one"     only that one
AUDIO effect thock '{"big":1}'    one effect as a file
AUDIO list                        every instrument, drum, effect and room
```

Read `../universal-motion/engine/track.mjs` first. It is short. Then write three tracks in one file: one full, one simple, one strange.

- **Give it a shape.** Quiet, a silence, one big moment, a soft landing. `parts` sets how loud each stretch is.
- **Meet the picture three or four times,** not at every cut.
- **Leave space.** When it feels thin, first make what is there better. Add something only after that.
- **Start with a sound in the first tenth of a second,** and end on purpose. The last sound is the one people keep.

The library in `../universal-motion/sounds` has fourteen finished pieces, each with its code. Listen, open the nearest one and change it until it is a stranger.

## 4. Listen with your eyes

You cannot hear. Look at the `.png`, read the table, and answer every `LOOK`. In the picture, a hit is a tall line, a note is a flat one, silence is black, and a grey fog over everything is echo you did not need. Do at least two rounds.

Then send the files, say what each one is in one line, say that you cannot hear them, and say which one you would pick and why.

## 5. Change the right thing

The table at the end of `steal.md` says what "boring", "cheap", "childish" and "like air" usually mean. If they say *almost*, keep the kind and work on weight and timing. If they say *no* twice, change the kind.

Everything it makes is theirs to use, sell and change. There is nothing to license.
