// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The music. Most of it is one tune, eight hundred years old, in the public domain, and about the Day of Wrath: the
// *Dies irae*. Here it's been dressed for the office.
//
// A note is its name, its octave and how many steps it lasts: "F5/2". A dash is a rest. A bar has eight steps, or six
// for a waltz, and `chords` has one for each bar.

const DIES =
  'F5/2 E5/2 F5/2 D5/2 E5/2 C5/2 D5/4 F5/2 F5/1 G5/1 F5/2 E5/2 D5/2 C5/2 E5/1 F5/1 E5/2 D5/8';
const ANSWER = 'A5/2 C6/2 A5/2 G5/2 F5/1 G5/1 A5/2 G5/2 F5/2 E5/2 D5/2 F5/2 E5/2 D5/8';
const WALTZ =
  'F5/2 E5/2 F5/2 D5/4 -/2 E5/2 C5/2 E5/2 D5/4 -/2 F5/2 F5/1 G5/1 F5/2 E5/2 D5/2 C5/2 E5/2 F5/2 E5/2 D5/4 -/2';

// What the city hums while it's working: first as it is, and then with somebody at the next desk joining in.
const WORK =
  'A4/3 C5/1 D5/4 F5/2 E5/1 D5/1 C5/4 A4/3 C5/1 D5/2 E5/2 F5/6 -/2 G5/3 F5/1 E5/2 D5/2 F5/3 E5/1 D5/2 C5/2 A4/2 C5/2 E5/2 D5/2 D5/8';
const BREAK =
  'F5/2 -/1 F5/1 G5/2 A5/2 C6/3 A5/1 G5/4 F5/2 -/1 F5/1 E5/2 D5/2 E5/6 -/2 F5/2 E5/2 F5/2 D5/2 E5/2 C5/2 D5/4 A4/2 C5/2 D5/2 E5/2 D5/8';
const BUILD =
  'C5/2 E5/2 G5/3 A5/1 G5/4 E5/4 F5/2 A5/2 C6/3 A5/1 G5/8 E5/2 G5/2 A5/3 G5/1 E5/4 D5/4 F5/2 E5/2 D5/2 B4/2 C5/8';

export const tunes = {
  title: {
    speed: 4.4,
    style: 'slow',
    voice: 'organ',
    lead: `${DIES} ${ANSWER} -/8`,
    chords: ['Dm', 'Am', 'Dm', 'Gm', 'Dm', 'F', 'C', 'Gm', 'Dm', 'A7'],
  },
  desk: {
    speed: 5.4,
    style: 'bossa',
    voice: 'flute',
    lead: `${WORK} -/8 ${BREAK} -/8`,
    chords: [
      'Dm9',
      'Am7',
      'Dm9',
      'Bb7',
      'Gm7',
      'Dm9',
      'A7',
      'Dm9',
      'Dm9',
      'F7',
      'C7',
      'Bb7',
      'A7',
      'Gm7',
      'Am7',
      'Dm9',
      'Dm9',
      'A7',
    ],
  },
  morning: {
    speed: 5.8,
    style: 'arpeggio',
    voice: 'bell',
    lead: `${BUILD} ${BUILD}`,
    chords: ['C', 'Am', 'F', 'C', 'Am', 'G', 'G7', 'C', 'C', 'Em', 'F', 'C', 'Am', 'Dm', 'G7', 'C'],
  },
  muzak: {
    speed: 5.6,
    style: 'bossa',
    voice: 'flute',
    lead: `${DIES} ${ANSWER} -/8`,
    chords: ['Dm9', 'Am7', 'Bb7', 'Gm7', 'Dm9', 'F7', 'C7', 'Gm7', 'Dm9', 'A7'],
  },
  waiting: {
    speed: 5.2,
    style: 'waltz',
    voice: 'bell',
    bar: 6,
    lead: WALTZ,
    chords: ['Dm', 'Gm', 'C', 'F', 'Bb', 'Gm', 'A', 'Dm'],
  },
  evening: {
    speed: 4.4,
    style: 'arpeggio',
    voice: 'reed',
    lead: `${BREAK} -/8 ${WORK} -/8`,
    chords: [
      'Dm',
      'F',
      'C',
      'Bb',
      'A',
      'Gm',
      'Am',
      'Dm',
      'A7',
      'Dm',
      'Am',
      'Dm',
      'Bb',
      'Gm',
      'Dm',
      'A7',
      'Dm',
      'A7',
    ],
  },
  tango: {
    speed: 6.2,
    style: 'tango',
    voice: 'reed',
    lead: `${DIES} ${ANSWER} A5/2 G#5/2 A5/4`,
    chords: ['Dm', 'A7', 'Dm', 'Gm', 'Dm', 'F', 'A7', 'Gm', 'Dm', 'A7'],
  },
  trouble: {
    speed: 3.4,
    style: 'drone',
    voice: 'organ',
    lead: 'F4/4 E4/4 F4/4 D4/4 E4/4 C4/4 D4/8',
    chords: ['Dm', 'Dm', 'Am', 'Dm'],
  },
};

/** What plays while the city's being built, one after the other. */
export const programme = ['desk', 'morning', 'muzak', 'evening', 'waiting', 'tango'];
