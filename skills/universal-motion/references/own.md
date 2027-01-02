# A look of its own

For a film that is none of the styles, or a bit of two. You have your laws from `references/think.md`. This is how they become pictures. `MOTION new my-film own` gives you an empty film with the laws at the top and nothing to copy.

## 1. Which tool makes your material

Everything in the kit is a tool and not a look. Pick by what your world is made of:

| made of | begin with | because |
|---|---|---|
| light, glass, water, smoke, fabric, frost, sand, anything with a surface | `painted(glsl)` or `glsl()` | every pixel is worked out, so light falls on it and through it |
| light itself: points that are one thing and then another | `swarm([...])`, `references/swarm.md` | nothing is swapped, so the whole film is one movement |
| solid things you could hold | `toy({ things, coats })`, `studio`, `sculpt` | real shadows, and you can walk round it |
| hundreds of small things that follow a rule | `drawn((c, q) => ...)` | a canvas takes thousands of lines, dots or scraps without slowing down |
| paper, print, labels, tickets, signs, diagrams | plain SVG, with `form` and `pen` | sharp at any size, and words can live on it |
| one shape that has to become many materials | `matter(path)` | the shape stays, the stuff changes |
| real pictures or film | `footage`, `picture` with `look` | then your law is what you do to them |

Mix two at most: one for the world, one for the words on it. Look at how one is used in an example, take the call, and leave the picture.

## 2. The law of motion, in code

This is what makes a look yours, more than colour. Write it once as a function and let **everything** go through it.

```js
// Only in steps: a hand moves it, eight times a second.
const handTime = q => Math.floor(q * 8) / 8;

// Everything falls and nothing rises. It lands once, gives a little, and stays.
const fallen = (q, from, height) => { const t = Math.max(0, q - from), land = .42; return t < land ? -height * (1 - (t / land) ** 2) : 14 * Math.exp(-(t - land) * 18); };

// Things do not move. They grow, from the side they are held by.
const grown = (q, i) => go(q, i * .07, .5, ease.out);

// The hero never moves. The world does, in the other direction.
const world = (q, svg) => at(W / 2 - 900 * q, H / 2, svg);

// Everything leans towards one point, more when it is near.
const pulled = (x, y, px, py, k) => { const d = Math.hypot(px - x, py - y) || 1, f = k * Math.exp(-d / 400); return [mix(x, px, f), mix(y, py, f)]; };

// It only gets simpler: nothing comes back once it has gone.
const left = (q, n, over) => Math.ceil(n * (1 - go(q, 0, over, ease.in)));
```

If you have to break the law for one shot, that shot had better be the big moment. Breaking it **once** is the strongest thing you can do with it.

## 3. One frame first

Do not write ten shots in a look nobody has seen.

1. **One frame,** the big moment, at full size: `MOTION frame my-film 60`. Stay with it until it is right. If you would not hang it on a wall, the film will not save it. `try` puts one number at several values side by side.
2. **One movement** of that frame: `strip`. Is the law visible without explaining it?
3. **The first frame** of the film. Then the rest, which now mostly follows.

A `glsl` scene that takes a minute to start asks for the same large picture several times in one pixel. Decide first where to look, then call it once: that took one of ours from about a minute to thirteen seconds.

If step 1 does not work after three honest rounds, the material is wrong. Change it before you change the idea.

## 4. Borrow the craft

A new look does not mean new mistakes. Take what already works from the guides, one part at a time:

- light on things: `lamplit`, `references/little-worlds.md`. Large words that belong to a place: `references/monument.md`
- timing and how one shot hands over to the next: `references/timing.md`, `references/joins.md`
- a hand, a pointer, a real screen inside your world: `references/demo.md`
- sound with a law of its own: `references/sound.md`, "Find the idea"

## 5. Is it a look, or a costume?

- **Swap it.** Would the same film work in cut paper, or in neon? Then the look has nothing to do with the idea. Go back to the verb.
- **Take out the words.** Can somebody still say what it is about?
- **Two shots, far apart.** Put the third and the last beside each other. Are they clearly from the same film? If not, a law was forgotten.
- **Say what it is made of, how it moves and what it sounds like,** in one breath. If you need an adjective such as modern, sleek or dynamic, there is no law there yet.

**See one.** `examples/onesentence` was made this way, from *"most meetings could be one sentence"*. Its `idea.md` has the laws, and `film.js` has two ways to move and no third. Read it for how the laws became code. Do not take the window.

When it works, keep `idea.md` beside the film. The next one reads it, so that it does not do the same again.
