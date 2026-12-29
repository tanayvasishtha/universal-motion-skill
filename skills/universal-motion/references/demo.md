# The product demo

One job, done once, by a hand, in the real product. 12 to 25 seconds. For "show how it works", a new feature, a launch post with something to see.

## Choose the job

Watch for the moment a person would say "oh, nice". **Start one step before it and stop one step after.** Signing in, menus and settings are not in the film. If the job takes nine presses, show the three that matter and cut between them.

Say it as a wish in the first second, in the words of the person who has it: *One thing left. My video has no sound.* Never start with the name.

## Get real screens

- Use the product itself, with believable sample data: real-looking names of things, no lorem ipsum, no real customers.
- Take one picture before each press and one after it, at the same size, at twice or three times the pixels. Crop away the browser and anything private.
- The press has to be true. If the button does not do that, do not show it.

```js
pictures: ['before.png', 'after.png'],
const STEPS = [
  [0,   { at: [.8, .9] }],                                                    // the hand is waiting
  [1.4, { at: [.43, .82], near: 2.3, press: true, show: 'after.png' }],       // goes there, presses, and the real next screen opens from that spot
  [2.8, { near: 2, spot: [.32, .5, .6, .13], hide: true }],                   // the result stays sharp, the rest goes soft
  [4.4, { near: 1 }],                                                         // and all of it
];
shot('the job', 160, ui.demo('before.png', STEPS, { ground: air('haze', [...]) }), { sound: ui.presses(STEPS) })
```

`seconds` is when the pointer arrives. The camera leaves a little before it, so the viewer already looks at the place when the press comes. Without a screenshot, draw the app in a function: `engine/starter-demo.js`.

## What makes it look expensive

- **Rest after each press.** Half a second where only the answer moves. Most demos never stop, and nobody sees the result.
- **Three distances.** All of it, the part, the detail. Go in once, stay for two presses, and come out once. A camera that goes in and out for every press makes people seasick.
- **The pointer has a life.** It waits, goes in one curve, presses, and gets out of the way before the result. It never circles something to point at it.
- **One thing sharp.** `spot` instead of an arrow, a red box or a label.
- **Speed up the boring part**, such as typing or loading, and say so if the speed is a claim.
- **The ground belongs to the product.** Two of its colours in `air`, darker or paler than the window so that the window is the brightest thing. The same air runs from the first shot to the end.
- **Words and window take turns.** While the hand works, no sentence is on screen. Three to five words between two scenes do more than captions.
- **Let one shot break out.** The best result leaves the window: the finished picture fills the page, the number stands alone, the sent message flies off. Without that shot it is a screen recording.

## Order

| time | what |
|---|---|
| 0 to 1.8 s | The wish, in five words, already moving |
| 1.8 to 7 s | The first press and its answer. The magic is here and not at the end |
| 7 to 12 s | The second thing it can do, closer and faster |
| 12 to 15 s | The result breaks out of the window |
| last 3 s | The name in the same light, what it does, the address |

**Sound:** quiet and dry. `ui.presses` puts a small real switch on each press, and one warm note answers when the result arrives. `lofi`, `space`, or no music at all with `objects` and the kit `controls`. `typed` only when people type. Nothing whooshes when the camera moves.
