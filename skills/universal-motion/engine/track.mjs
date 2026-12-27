// Music and sound without a film. A track is a plain object, and audio.mjs turns it into a file:
//
//   import { n, grid, tracks } from '<engine>/track.mjs';
//   const at = grid(96);                                        // at(16) is the second bar, in sixteenths
//   export default tracks({ seconds: 10, bpm: 96 }, {
//     'first light': { room: 'sky', warm: .4, go({ play, drum, effect }) { play.piano(at(0), n(74), .2, 2.8); } },
//   });
//
// room, warm (0 to 1, darker) and low (the note drums are tuned to, in Hz) set the sound of the place. parts are [from, to, how loud] in seconds.
// top is a curve of the highest pitch let through, for opening a door. gaps are [from, to] in dead silence. close is for knocks and clicks instead of music.
import { studio } from './instruments.mjs';
import { wav } from './sound.mjs';

/** A note by its number on a keyboard: 60 is the middle C, 69 is 440 Hz, and 12 is an octave. */
export const n = m => 440 * 2 ** ((m - 69) / 12);
/** The time of each sixteenth. lean is how late the ones between the beats are, in seconds: .01 to .02 feels like a person. */
export const grid = (bpm, lean = 0) => k => k * 15 / bpm + (k % 2 === 1 ? lean : 0);
/** Several tracks that share a length, a speed and a shape. */
export const tracks = (shared, list) => Object.fromEntries(Object.entries(list).map(([name, t]) => [name, { ...shared, ...t }]));
/** Plays a track and gives the finished WAV file. */
export function make({ seconds = 10, bpm = 120, room = 'room', warm = 0, low = 48, parts, top = () => 20000, volume = () => 1, gaps = [], close = false, go }) {
  if (typeof go !== 'function') throw new Error('A track needs go({ play, drum, effect }) { ... }.');
  const desk = studio(seconds, { room, beat: 60 / bpm, low }); go(desk);
  return wav(desk.mix({ parts: (parts ?? [[0, seconds, 1]]).map(([from, to, want]) => ({ from, to, want })), warm, top, volume, gaps, close }));
}
