// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The pictures on the buttons. They're models too, made of the same cubes as the city, only smaller: 20 cubes wide, so
// that one comes to 40 pixels and is as sharp as everything else.

import { Model } from '../voxels.js';

const small = (high = 30) => new Model(20, high);

export const icons = {
  look() {
    // An eye. It's looking at you, because you're the one who's in front of it.
    const m = small();
    return m
      .ball(10, 10, 12, 9.5, 'white')
      .ball(14, 14, 14, 5.2, 'orange')
      .ball(16, 16, 15, 3.4, 'coal')
      .box(17, 13, 19, 1, 1, 2, 'white');
  },
  clear() {
    const m = small(24);
    m.box(1, 3, 1, 13, 3, 4, 'coal')
      .box(1, 14, 1, 13, 3, 4, 'coal')
      .box(2, 5, 3, 11, 10, 6, 'yellow')
      .box(2, 6, 9, 7, 8, 7, 'mustard')
      .box(2, 7, 11, 7, 7, 3, '*cool')
      .box(1, 5, 16, 9, 10, 1, 'yellow');
    return m
      .box(16, 1, 1, 2, 18, 8, 'steel')
      .box(13, 6, 4, 3, 2, 2, 'iron')
      .box(13, 12, 4, 3, 2, 2, 'iron')
      .box(11, 7, 9, 2, 2, 6, 'soot');
  },
  zones() {
    const m = small();
    m.box(0, 0, 0, 9, 9, 2, 'teal')
      .box(11, 0, 0, 9, 9, 2, 'gold')
      .box(0, 11, 0, 9, 9, 2, 'bloom')
      .box(11, 11, 0, 9, 9, 2, 'slab');
    m.box(2, 2, 2, 5, 5, 5, 'cream')
      .hip(1, 1, 7, 7, 7, 'copper')
      .box(13, 2, 2, 5, 5, 12, 'mustard')
      .box(13, 6, 9, 5, 1, 3, '*glass')
      .box(17, 2, 9, 1, 5, 3, '*glass');
    return m
      .box(2, 13, 2, 5, 5, 7, 'wine')
      .box(2, 13, 9, 1, 1, 3, 'bone')
      .box(6, 17, 9, 1, 1, 3, 'bone')
      .box(4, 17, 2, 2, 1, 4, '*lava');
  },
  roads() {
    const m = small(16);
    m.box(0, 0, 0, 20, 20, 1, 'moss')
      .box(5, 0, 1, 10, 20, 1, 'tar')
      .box(0, 5, 1, 20, 10, 1, 'tar')
      .box(4, 0, 1, 1, 5, 2, 'slab')
      .box(15, 0, 1, 1, 5, 2, 'slab')
      .box(4, 15, 1, 1, 5, 2, 'slab')
      .box(15, 15, 1, 1, 5, 2, 'slab');
    m.box(1, 10, 1, 3, 1, 1, 'yellow')
      .box(16, 10, 1, 3, 1, 1, 'yellow')
      .box(10, 1, 1, 1, 3, 1, 'yellow')
      .box(10, 16, 1, 1, 3, 1, 'yellow');
    return m
      .box(6, 7, 2, 9, 5, 3, 'red')
      .box(8, 7, 5, 5, 5, 3, '*cool')
      .box(8, 7, 8, 5, 5, 1, 'red')
      .box(15, 8, 3, 1, 1, 1, '*lamp')
      .box(15, 10, 3, 1, 1, 1, '*lamp');
  },
  heat() {
    const m = small(32);
    m.cylinder(10, 10, 0, 7, 3, 'soot')
      .cylinder(10, 10, 3, 7, 5, '*lava', 8)
      .cylinder(10, 10, 8, 8, 9, '*lava', 4)
      .cylinder(9, 9, 17, 4, 9, '*lava', 0.6);
    return m
      .cylinder(13, 13, 4, 5, 5, '*ember')
      .cylinder(13, 13, 9, 5, 7, '*ember', 1)
      .cylinder(15, 15, 4, 3, 3, '*flame')
      .cylinder(15, 15, 7, 3, 4, '*flame', 0.6);
  },
  coffee() {
    const m = small(26);
    m.cylinder(9, 11, 0, 9, 2, 'slab')
      .cylinder(9, 11, 2, 5, 3, 'white', 7)
      .cylinder(9, 11, 5, 7.5, 9, 'white')
      .cylinder(9, 11, 13, 6, 1, 'coffee')
      .box(16, 9, 6, 4, 2, 2, 'white')
      .box(18, 9, 6, 2, 2, 6, 'white')
      .box(16, 9, 11, 4, 2, 2, 'white');
    return m
      .box(6, 9, 17, 1, 1, 3, 'cloth')
      .box(7, 9, 20, 1, 1, 3, 'cloth')
      .box(11, 12, 17, 1, 1, 3, 'cloth')
      .box(10, 12, 20, 1, 1, 4, 'cloth');
  },
  service() {
    // A horn, for blowing when it's cold.
    const m = small(26);
    m.box(2, 3, 0, 16, 14, 12, 'red')
      .box(2, 3, 12, 16, 14, 1, 'white')
      .box(4, 16, 1, 5, 1, 8, '*lamp')
      .box(11, 16, 1, 5, 1, 8, '*lamp')
      .box(17, 6, 5, 1, 3, 4, '*glass')
      .box(17, 11, 5, 1, 3, 4, '*glass');
    return m
      .box(4, 5, 13, 5, 5, 9, 'brick')
      .box(4, 5, 19, 5, 5, 2, '*flame')
      .hip(3, 4, 22, 7, 7, 'copper', 1);
  },
  nice() {
    const m = small(30);
    m.cylinder(10, 10, 0, 9, 1, 'lawn')
      .box(9, 9, 1, 3, 3, 9, 'dark')
      .ball(10, 10, 17, 8, 'bramble')
      .ball(14, 14, 13, 4, 'thorn');
    return m
      .box(3, 15, 1, 1, 1, 2, 'bloom')
      .box(6, 17, 1, 1, 1, 2, 'yellow')
      .box(15, 17, 1, 1, 1, 2, 'bloom');
  },
  grim() {
    // One of the damned's least favorite faces.
    const m = small(30);
    m.box(3, 3, 2, 14, 14, 13, 'brick')
      .box(5, 5, 0, 10, 10, 2, 'wine')
      .box(3, 3, 15, 3, 3, 4, 'bone')
      .box(1, 3, 18, 3, 2, 5, 'bone')
      .box(14, 14, 15, 3, 3, 4, 'bone')
      .box(15, 16, 18, 3, 3, 5, 'bone');
    m.box(5, 16, 9, 3, 1, 3, '*ember')
      .box(11, 16, 9, 3, 1, 3, '*ember')
      .box(16, 5, 9, 1, 3, 3, '*ember')
      .box(16, 11, 9, 1, 3, 3, '*ember')
      .box(5, 16, 4, 10, 1, 2, 'coal')
      .box(16, 5, 4, 1, 10, 2, 'coal');
    return m
      .box(6, 16, 5, 1, 1, 1, 'white')
      .box(13, 16, 5, 1, 1, 1, 'white')
      .box(4, 16, 13, 4, 1, 1, 'wine')
      .box(11, 16, 13, 4, 1, 1, 'wine');
  },
  land() {
    const m = small(26);
    m.box(0, 0, 0, 20, 20, 4, 'dirt')
      .box(0, 0, 4, 20, 20, 2, 'ash')
      .box(0, 0, 6, 14, 14, 3, 'dirt')
      .box(0, 0, 9, 14, 14, 1, 'olive')
      .box(0, 0, 10, 8, 8, 4, 'rock')
      .box(0, 0, 14, 8, 8, 1, 'moss');
    return m.box(15, 15, 5, 5, 5, 1, '*lava').thornTree(3, 3, 15, 9);
  },
  money() {
    const m = small(26);
    for (const [x, y, h] of [
      [7, 7, 7],
      [14, 8, 3],
      [8, 15, 4],
    ])
      for (let up = 0; up < h; up++) m.cylinder(x, y, up * 2, 5, 2, up % 2 ? 'gold' : 'brass');
    return m.cylinder(7, 7, 14, 3.4, 1, 'mustard').box(7, 6, 15, 2, 2, 1, 'gold');
  },
  honor() {
    const m = small(32);
    m.box(4, 4, 0, 12, 12, 4, 'dark')
      .box(7, 7, 4, 6, 6, 2, 'wood')
      .cylinder(10, 10, 6, 2, 5, 'gold')
      .cylinder(10, 10, 11, 3, 10, 'gold', 7)
      .cylinder(10, 10, 20, 5.6, 1, 'coal');
    return m
      .box(17, 9, 13, 2, 2, 6, 'gold')
      .box(9, 17, 13, 2, 2, 6, 'gold')
      .line(6, 14, 21, 3, 17, 27, 'bone', 2)
      .line(14, 6, 21, 17, 3, 27, 'bone', 2);
  },
  wire() {
    const m = small(34);
    return m
      .box(0, 0, 0, 20, 20, 1, 'ash')
      .box(9, 9, 1, 2, 2, 26, 'dark')
      .box(3, 9, 23, 14, 2, 2, 'dark')
      .box(3, 9, 25, 2, 2, 2, 'white')
      .box(15, 9, 25, 2, 2, 2, 'white')
      .line(4, 10, 27, 0, 0, 23, '*ember')
      .line(16, 10, 27, 12, 0, 23, '*ember')
      .line(4, 10, 27, 4, 19, 22, '*ember')
      .line(16, 10, 27, 16, 19, 22, '*ember');
  },
  sign() {
    const m = small(26);
    m.box(9, 9, 0, 2, 2, 12, 'dark')
      .box(2, 10, 10, 16, 2, 11, 'wood')
      .box(3, 12, 11, 14, 1, 9, 'cream');
    return m
      .box(5, 13, 17, 10, 1, 1, 'dark')
      .box(5, 13, 15, 7, 1, 1, 'dark')
      .box(5, 13, 13, 9, 1, 1, 'dark')
      .box(5, 12, 17, 10, 1, 1, 'dark')
      .box(5, 12, 15, 7, 1, 1, 'dark')
      .box(5, 12, 13, 9, 1, 1, 'dark');
  },
  unpipe() {
    const m = small(26);
    return m
      .box(0, 0, 0, 20, 20, 2, 'dirt')
      .box(0, 8, 2, 7, 4, 4, 'brass')
      .box(13, 8, 2, 7, 4, 4, 'brass')
      .box(6, 7, 1, 2, 6, 6, 'iron')
      .box(12, 7, 1, 2, 6, 6, 'iron')
      .line(6, 16, 3, 14, 4, 16, 'red', 2)
      .line(6, 4, 3, 14, 16, 16, 'red', 2);
  },
  raise() {
    const m = small(30);
    return m
      .box(0, 0, 0, 20, 20, 3, 'dirt')
      .hip(3, 3, 3, 14, 14, 'ash', 1.1)
      .box(9, 9, 13, 2, 2, 8, 'gold')
      .hip(6, 6, 20, 8, 8, 'gold', 1.2);
  },
  lower() {
    const m = small(30);
    m.box(0, 0, 0, 20, 20, 9, 'dirt').box(0, 0, 9, 20, 20, 1, 'ash');
    for (let deep = 0; deep < 6; deep++)
      m.box(4 + deep, 4 + deep, 9 - deep, 12 - deep * 2, 12 - deep * 2, 1, null);
    m.box(9, 9, 17, 2, 2, 8, 'gold');
    for (let up = 0; up < 5; up++)
      m.box(9 - up, 9 - up, 12 + up, 2 + up * 2, 2 + up * 2, 1, 'gold');
    return m;
  },
  level() {
    const m = small(20);
    return m
      .box(0, 0, 0, 20, 20, 5, 'dirt')
      .box(0, 0, 5, 20, 20, 1, 'ash')
      .box(2, 9, 7, 16, 3, 3, 'gold')
      .box(8, 9, 10, 4, 3, 1, '*screen');
  },
  lava() {
    const m = small(16);
    return m
      .box(0, 0, 0, 20, 20, 5, 'rock')
      .box(3, 3, 4, 14, 14, 1, '*lava')
      .box(5, 7, 4, 4, 2, 1, '*ember')
      .box(10, 11, 4, 5, 2, 1, '*ember')
      .box(12, 5, 4, 2, 2, 1, '*flame');
  },
  dezone() {
    const m = small(20);
    return m
      .box(1, 1, 0, 18, 18, 2, 'teal')
      .box(3, 3, 1, 14, 14, 1, 'ash')
      .line(4, 4, 2, 14, 14, 2, 'red', 3)
      .line(14, 4, 2, 4, 14, 2, 'red', 3);
  },
  // Along the top
  budget() {
    const m = small(24);
    return m
      .box(3, 2, 0, 13, 16, 3, 'wine')
      .box(4, 3, 3, 12, 14, 2, 'cream')
      .box(3, 2, 5, 13, 16, 1, 'wine')
      .box(6, 5, 6, 7, 1, 1, 'gold')
      .box(6, 8, 6, 7, 1, 1, 'gold')
      .cylinder(13, 14, 6, 4, 2, 'gold')
      .cylinder(13, 14, 8, 4, 2, 'brass')
      .cylinder(13, 14, 10, 4, 2, 'gold');
  },
  maps() {
    const m = small(12);
    m.box(0, 2, 0, 6, 16, 2, 'cream')
      .box(6, 2, 1, 7, 16, 2, 'bone')
      .box(13, 2, 0, 7, 16, 2, 'cream')
      .box(1, 4, 2, 4, 6, 1, 'teal')
      .box(7, 6, 3, 5, 4, 1, 'orange')
      .box(14, 10, 2, 5, 6, 1, 'plum');
    return m.box(15, 5, 2, 2, 2, 7, 'red');
  },
  graphs() {
    const m = small(30);
    return m
      .box(0, 0, 0, 20, 20, 1, 'slab')
      .box(2, 12, 1, 4, 4, 6, 'bloom')
      .box(7, 9, 1, 4, 4, 11, 'gold')
      .box(12, 6, 1, 4, 4, 17, 'teal');
  },
  advisors() {
    const m = small(30);
    m.box(4, 5, 0, 12, 10, 9, 'navy')
      .box(9, 14, 3, 3, 1, 6, 'white')
      .box(10, 15, 3, 1, 1, 5, 'red')
      .box(5, 5, 9, 10, 10, 10, 'skin')
      .box(5, 5, 19, 2, 2, 5, 'bone')
      .box(13, 5, 19, 2, 2, 5, 'bone');
    return m
      .box(6, 14, 14, 3, 1, 2, 'white')
      .box(11, 14, 14, 3, 1, 2, 'white')
      .box(7, 14, 14, 1, 1, 1, 'coal')
      .box(12, 14, 14, 1, 1, 1, 'coal')
      .box(14, 7, 14, 1, 2, 2, 'coal')
      .box(7, 14, 11, 6, 1, 1, 'wine');
  },
  laws() {
    const m = small(26);
    return m
      .box(2, 5, 0, 16, 10, 3, 'wood')
      .box(4, 7, 3, 12, 6, 2, 'dark')
      .box(3, 8, 11, 12, 6, 6, 'wood')
      .box(2, 7, 10, 2, 8, 8, 'brass')
      .box(14, 7, 10, 2, 8, 8, 'brass')
      .line(9, 11, 5, 9, 11, 11, 'dark', 2);
  },
  paper() {
    const m = small(16);
    m.box(1, 2, 0, 17, 16, 2, 'bone')
      .box(1, 2, 2, 17, 16, 1, 'white')
      .box(3, 4, 3, 13, 2, 1, 'coal')
      .box(3, 8, 3, 6, 5, 1, 'gray');
    for (const y of [8, 10, 12, 15]) m.box(y > 13 ? 3 : 11, y, 3, y > 13 ? 13 : 5, 1, 1, 'slate');
    return m;
  },
  album() {
    const m = small(26);
    // The part that most witnesses describe.
    m.cylinder(10, 10, 0, 9, 3, 'brass')
      .cylinder(10, 10, 3, 8, 1, 'gold')
      .ball(10, 10, 9, 6, 'wood')
      .ball(13, 13, 7, 3.4, 'white')
      .box(5, 9, 13, 2, 2, 7, 'wood')
      .box(9, 5, 13, 2, 2, 7, 'wood');
    return m;
  },
  city() {
    const m = small(30);
    return m
      .box(2, 2, 0, 16, 16, 15, 'navy')
      .box(5, 17, 1, 10, 1, 6, 'steel')
      .box(7, 17, 2, 2, 1, 4, 'coal')
      .box(4, 17, 9, 12, 1, 5, 'cream')
      .box(5, 4, 15, 10, 1, 0, 'coal')
      .box(17, 5, 2, 1, 10, 1, 'slate')
      .box(17, 5, 4, 1, 10, 1, 'slate');
  },
  options() {
    const m = small(22);
    for (let turn = 0; turn < 8; turn++)
      m.box(
        Math.round(8 + Math.cos(turn * 0.785) * 8),
        Math.round(8 + Math.sin(turn * 0.785) * 8),
        1,
        4,
        4,
        4,
        'iron',
      );
    return m.cylinder(10, 10, 0, 8, 6, 'steel').cylinder(10, 10, 5, 3.4, 1, 'coal');
  },
  help() {
    const m = small(30);
    return m
      .box(8, 9, 0, 4, 4, 4, 'gold')
      .box(8, 9, 6, 4, 4, 6, 'gold')
      .box(8, 9, 11, 9, 4, 4, 'gold')
      .box(13, 9, 14, 4, 4, 6, 'gold')
      .box(4, 9, 19, 13, 4, 4, 'gold')
      .box(3, 9, 15, 4, 4, 6, 'gold');
  },
};
