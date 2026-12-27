// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { pitchOf } from './chords.js';

const notes = (list, gap, long, options) => (sound, time) => {
  for (const [at, note] of list.entries())
    sound.note(pitchOf(note), time + at * gap, long, options);
};

/** Each is given the Sound, and when. */
export const effects = {
  // Building
  place(sound, time) {
    sound.note(150, time, 0.12, { wave: 'sine', loud: 0.4, to: 55 });
    sound.noise(time, 0.07, { loud: 0.3, pitch: 900 });
  },
  lay(sound, time) {
    sound.noise(time, 0.06, { loud: 0.22, pitch: 1500 });
    sound.noise(time + 0.07, 0.05, { loud: 0.16, pitch: 1100 });
  },
  zone: notes(['D5', 'F5'], 0.05, 0.06, { loud: 0.035 }),
  clear(sound, time) {
    sound.noise(time, 0.3, { loud: 0.35, pitch: 700 });
    sound.note(80, time, 0.22, { wave: 'square', loud: 0.07, to: 35 });
  },
  no: notes(['E3', 'C3'], 0.09, 0.1, { wave: 'sawtooth', loud: 0.05 }),
  back: notes(['F5', 'D5'], 0.05, 0.06, { loud: 0.035 }),
  tick: notes(['A5'], 0, 0.03, { loud: 0.025 }),
  // News
  paper(sound, time) {
    for (const at of [0, 0.05, 0.1]) sound.noise(time + at, 0.05, { loud: 0.12, pitch: 3800 });
  },
  seen: notes(['A5', 'D6', 'A5', 'F6'], 0.11, 0.5, { wave: 'triangle', loud: 0.1, fades: true }),
  coin: notes(['B5', 'E6'], 0.07, 0.3, { loud: 0.06, fades: true }),
  award: notes(['C5', 'E5', 'G5', 'C6', 'E6'], 0.08, 0.2, { loud: 0.05 }),
  alarm: notes(['F4', 'E4', 'F4', 'D4'], 0.2, 0.22, { wave: 'sawtooth', loud: 0.07 }),
};
