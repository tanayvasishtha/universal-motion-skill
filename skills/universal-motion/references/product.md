# The product film

Moving type and the real product, in 10 to 20 seconds. See `examples/tour/film.js`, with a real screenshot, and `examples/tidewise/film.js`, where the phone is drawn.

## Order

| time | job |
|---|---|
| 0 to 1.5 s | The problem in five words or fewer, in `say.drop` or `say.rise` |
| 1.5 to 5 s | The product, close. `ui.screen` starts on the one detail that answers the problem, crosses to a second, then pulls back to show all of it |
| 5 to 7 s | What changes. One line with a slot: `say.swap('Make them ', ['loud', 'boxed', 'yours'], '.')` |
| 7 to 9 s | One action. A press, and the thing opens: `ui.click` with `ui.grow` |
| 9 to 11 s | The one number or fact that matters, alone on the page |
| last 2.4 s | Name, what it does, address |

## Rules that make it look expensive

- **Use a real screenshot**, at double size, with sample data in it. Redrawing the interface loses the trust. Crop out browser bars, names and email addresses.
- **The camera moves and the product stays whole.** Two or three stops, with a rest at each: give a stop two entries about .5 s apart with nearly the same numbers. Never point it at something too small to read.
- **One thing becomes another.** A button that grows into the window beats a fade between them.
- **One move per shot.** While the type moves, nothing else does.
- **Numbers roll once and then hold** for at least a second. A true small number beats a big vague one. `0` is a great number.
- **Bars and line are the same values.** Name the source on screen.
- **Three loud colours, near-black and off-white.** Take them from the product. Change the ground at each cut.
- Use a different way in for each shot, or a plain cut. Never the same one twice.

## No screenshot yet

Use `ui.phone(q => svg)`. Its screen is a page 390 wide and 844 tall. Put **one** thing on it, big, that changes while they watch: a curve with a dot, a bill that splits, a door that unlocks. Everything on the screen has to agree. If the dot reaches low water, the words change at that moment and so does the picture under them. Mark sample data as sample.

Better still, let the whole film do what the product does. In `tidewise` the water comes in over the first line, and goes out to uncover the name.

**No line of words alone on a flat colour more than once.** Give it something to stand on, push against or be uncovered by.

## Phone size

Put `size('tall')` first. Keep words between 12% and 80% of the height, since the app covers the rest. Break lines in two and make them bigger. Use `W` and `H` for places, not 1920 and 1080.

**Let one thing carry the whole film.** The strongest product films hardly cut. A word grows a border and is a button, a press closes it into an icon, and the icon opens into a bar: `ui.become`. The eye never has to look for the subject again. Use the real buttons and words of the product, and let the world behind it answer each press. See `examples/goodnight`.

**Sound:** open small (`energy: 1`), let the band in when the product appears, and give every press its click. `examples/tour` is on mute until the tool opens.
