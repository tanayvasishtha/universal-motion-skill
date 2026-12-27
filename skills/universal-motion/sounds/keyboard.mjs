// A launch film typed on a mechanical keyboard, 10 seconds, without a note of music.
// Taken apart: the build of a drum solo (light, light, heavy), the silence of a good watch advert, and the most satisfying object on a desk.
import { tracks } from '../engine/track.mjs';

const f = frame => frame / 30;
const typed = touch => ({ go({ effect }) {
  const key = (frame, gain, pan = 0, big = 0, pitch = 1, up = .09) => effect.thock(f(frame), gain, 0, { touch, pan, big, pitch, up }), space = (frame, gain, pitch = 1) => { key(frame, gain, 0, 1, pitch, .11); key(frame + .14, gain * .55, -.35, 0, pitch * .96, 0); key(frame + .24, gain * .45, .4, 0, pitch * 1.03, 0); };
  // One big key, and the board answers outwards.
  space(0, 1.15, .96); [[3.6, .42], [5.1, .36], [6.9, .38], [8.7, .28], [10.2, .27], [12.3, .2], [14.4, .15]].forEach(([k, g], i) => key(k, g, (i % 2 ? -1 : 1) * (.3 + i * .09), 0, 1.02 - .01 * i, .075));
  // Five quick looks, a little firmer each time. Then the words.
  [24, 27, 33, 39, 45].forEach((k, i) => key(k, .4 + .05 * i, (i % 2 ? -1 : 1) * .35, 0, 1 + .012 * i, i ? .08 : 0));
  space(48, 1); key(57, .66, .2, 0, 1.02); key(66, .74, -.2, 0, .99); key(75, .84, .12, .3, .97); space(87, .88, .97); key(96, .5, -.3, 0, 1.03); key(105, .66, .28);
  // A number runs up, and lands.
  effect.thock(f(117), 1, 0, { touch, run: 15, time: .365 }); space(129, 1.2, .94);
  key(144, .86, -.1, .5, .98); key(156, .52, .3, 0, 1.03); key(165, .8, -.15, .3, .98); key(177, .5, .28, 0, 1.03); key(189, .84, -.05, .5, .97); key(192, .46); key(207, .52, .12, 0, 1.02); space(216, .92, .98);
  // Nothing, then the biggest key on the board, a name typed by a person, and two last keys: ta-dum.
  space(240, 1.4, .9); [243, 246].forEach((k, i) => key(k, .34, i ? -.25 : .25, 0, 1.01, 0));
  [0, 1.5, 2.7, 4.1, 6, 7.2, 8.7, 9.8, 11.2].forEach((d, i) => key(249 + d, [.66, .42, .46, .42, .7, .44, .48, .46, .56][i], -.45 + i * .11, 0, [.98, 1.02, 1.03, 1.01, .97, 1.02, 1.04, 1.02, 1][i], i === 3 || i === 8 ? .07 : 0));
  key(264, .8, .3, .6, .95); key(276, .6, -.12, 0, 1.05, 0); space(279.9, .95, .94);
} });

export default tracks({ seconds: 10, room: 'dry', close: true }, { 'keyboard crisp': typed('crisp'), 'keyboard warm': typed('warm') });
