# How long things take

Taste decides what moves. These decide how it feels, and most bad films get them wrong in the same way: everything takes half a second, everything starts together, and everything bounces.

| what | frames at 30 a second | curve |
|---|---|---|
| a word, a card or a panel arrives | 12, from 6 to 22 | `ease.out` |
| the hero of a shot, or the name at the end | 18 to 30, half of the way in the first 3 | `ease.snap` |
| something leaves | 10 to 14, and it is fastest as it goes | `ease.in` |
| one thing becomes another, the camera travels | 14 to 24 | `ease.both` |
| a fade that helps a movement | 4 to 6 | `ease.line` |
| a slow drift, so a held picture breathes | the whole shot, 1 to 3 pixels a frame | `ease.line` |
| a press | down in 2, up in 6 to 10 | |
| letters, tiles or rows, one after another | 1 to 3 apart | `ripple(i, .05)` |
| words, one after another | 2 to 5 apart, and 8 to 12 if a voice says them | `ripple(i, .12)` |
| the last few things of a film | about 8 apart | |

The middle values come from a study that measured 4,288 moves in 53 professional pieces, frame by frame ([motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing), Apache 2.0). The rest is what worked in our own films.

## What the numbers say

- **Move it, and hardly ever only fade it.** A fade alone is what a slide does.
- **Fast in, slow to stop. Slow to start, fast out.** Turn those round and a film feels tired.
- **Bouncing is rare.** Fewer than one move in ten went past its mark. When one did, it leaned over late and gently and came back: `ease.lean`. Give a film one, on the thing that deserves it. For everything else use `ease.out`, or a `spring` with a `damp` near 20.
- **Tails overlap.** The next thing sets off when the one before is halfway. Even gaps sound like a clock, so `ripple` makes them slightly uneven.
- **Things with a name come from close to you.** A logo or a big word starts larger than it ends and settles down to its size. It does not grow out of a dot, unless the growing is the idea.
- **Cut while it moves.** Leave a shot before the movement is over, and start the next with one already going. Two shots that both come to rest feel like two slides.
- **The end is slower and has more air** than anything before it.

## Two shots, one line

Before you draw, write one line for each cut:

| last frame of this shot | first frame of the next | why it changes |
|---|---|---|
| the button, 420 wide, middle, moving down | the same button, now a door handle, same place and size | he pressed it |

If the last column is empty, the cut is a page turn in a slide show. Change one of the shots until it is not. Most of the work of a film is in this table.

## Reading

`check` measures every line in the finished film: from the first frame it can be read to the last. One new word needs .3 seconds, two or three need .7, and longer lines .28 a word. Words that were already there cost nothing, so a line where one word changes can be quick. Fast films are fast between the words, not during them.
