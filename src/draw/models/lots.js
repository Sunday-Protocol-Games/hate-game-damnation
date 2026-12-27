// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What comes up by itself in the three zones. There are nine sorts of each: three sizes of lot by three grades, and a
// few of every sort, so that a street isn't all the same house.

import { Model } from '../voxels.js';
import { Dice } from '../../city/dice.js';

const WALLS = [
  ['rose', 'brick', 'sand', 'olive', 'rust'],
  ['cream', 'lilac', 'mint', 'sky', 'rose', 'mustard'],
  ['white', 'cream', 'teal', 'plum', 'lilac', 'bone'],
];
const ROOFS = ['tile', 'shingle', 'ruby', 'thatch', 'copper'];

function house(m, x, y, w, d, dice, grade) {
  const wall = dice.pick(WALLS[grade]);
  const roof = dice.pick(ROOFS);
  const floors = grade === 2 ? 2 : 1 + dice.below(2);
  const h = 9 * floors;
  m.box(x - 1, y - 1, 0, w + 2, d + 2, 1, 'slab');
  m.block(x, y, 1, w, d, h, wall, { floor: 9, tall: 4, sill: 3, dark: 0.25, salt: dice.below(99) });
  const along = w >= d ? 'x' : 'y';
  if (dice.chance(0.6)) m.gable(x - 1, y - 1, h + 1, w + 2, d + 2, roof, { along, wall });
  else m.hip(x - 1, y - 1, h + 1, w + 2, d + 2, roof);
  m.door(x + Math.floor(w / 2) - 1, y + d - 1, 1, 3, 6).door(x + Math.floor(w / 2) - 1, y, 1, 3, 6);
  if (dice.chance(0.7)) m.chimney(x + 2, y + 2, h, 11);
  // A pair of horns over the door, or on the roof if they've done well.
  if (grade === 2)
    m.box(x + 1, y + d - 2, h + 1, 1, 1, 5, 'bone').box(
      x + w - 2,
      y + d - 2,
      h + 1,
      1,
      1,
      5,
      'bone',
    );
}

function yard(m, dice) {
  const { n } = m;
  m.floor('lawn');
  for (let many = 0; many < n * 0.7; many++)
    m.set(dice.below(n), dice.below(n), 0, dice.pick(['moss', 'olive']));
}

export function quarters(size, grade, look) {
  const dice = new Dice(look * 31 + size * 7 + grade + 1);
  if (size === 1) {
    const m = new Model(1, 48);
    yard(m, dice);
    const w = 14 + grade * 3 + dice.below(4);
    const d = 13 + grade * 2 + dice.below(4);
    const x = 3 + dice.below(26 - w);
    const y = 3 + dice.below(24 - d);
    house(m, x, y, w, d, dice, grade);
    m.box(x + Math.floor(w / 2) - 1, y + d, 0, 3, 32 - y - d, 1, 'slab');
    if (grade)
      m.rim(0, 0, 1, 32, 32, 2, grade > 1 ? 'hedge' : 'white', grade > 1 ? 1 : 3).box(
        x + Math.floor(w / 2) - 1,
        31,
        1,
        3,
        1,
        2,
        null,
      );
    if (x > 8) m.thornTree(3, 24, 1, 12);
    else m.thornTree(27, 25, 1, 11);
    return m;
  }
  if (size === 2) {
    const floors = [3, 5, 7][grade] + dice.below(2);
    const h = floors * 8;
    const m = new Model(2, h + 26);
    m.floor('pave').box(2, 2, 0, 60, 60, 1, 'lawn');
    const wall = dice.pick(WALLS[grade]);
    const options = { trim: 'slab', dark: 0.3, salt: dice.below(99), pane: 4, gap: 3 };
    const shape = dice.below(3);
    if (shape === 0) {
      m.block(7, 8, 1, 50, 20, h, wall, options).block(7, 28, 1, 18, 28, h - 8, wall, {
        ...options,
        salt: 5,
      });
      m.box(8, 9, h + 1, 48, 18, 1, 'tar').box(8, 29, h - 7, 16, 26, 1, 'tar');
      m.box(34, 38, 1, 18, 14, 1, '*lava').rim(33, 37, 1, 20, 16, 2, 'slab');
    } else if (shape === 1) {
      m.block(9, 9, 1, 46, 46, h, wall, options).box(10, 10, h + 1, 44, 44, 1, 'tar');
      m.box(24, 24, h + 1, 16, 14, 7, 'slab');
    } else {
      m.block(8, 10, 1, 21, 44, h, wall, options).block(
        35,
        10,
        1,
        21,
        44,
        h - 8,
        dice.pick(WALLS[grade]),
        { ...options, salt: 9 },
      );
      m.gable(7, 9, h + 1, 23, 46, dice.pick(ROOFS), { along: 'y', wall }).box(
        36,
        11,
        h - 7,
        19,
        42,
        1,
        'tar',
      );
    }
    // A water tank on every roof, only it isn't water.
    m.cylinder(44, 17, h + 2, 5, 8, 'wood').cylinder(44, 17, h + 10, 5, 4, 'dark', 1);
    m.door(28, 27, 1, 6, 7).thornTree(4, 58, 1, 13).thornTree(58, 57, 1, 12);
    if (grade === 2) m.rim(2, 2, 1, 60, 60, 3, 'hedge');
    return m;
  }
  const floors = [6, 9, 13][grade] + dice.below(3);
  const h = floors * 8;
  const m = new Model(3, h + 34);
  m.floor('pave').box(3, 3, 0, 90, 90, 1, 'lawn');
  const wall = dice.pick(WALLS[grade]);
  const options = { trim: 'slab', dark: 0.3, salt: dice.below(99), pane: 4, gap: 3 };
  m.block(10, 10, 1, 76, 76, 16, dice.pick(['slab', 'brick', 'wine']), {
    pane: 7,
    gap: 3,
    tall: 6,
    floor: 16,
    sill: 4,
  }).box(11, 11, 17, 74, 74, 1, 'lawn');
  if (dice.chance(0.5)) {
    m.block(14, 14, 17, 30, 66, h, wall, options).box(15, 15, h + 17, 28, 64, 1, 'tar');
    m.block(52, 14, 17, 30, 40, h * 0.7, wall, { ...options, salt: 3 }).box(
      53,
      15,
      17 + h * 0.7,
      28,
      38,
      1,
      'tar',
    );
    m.cylinder(67, 68, 18, 9, 1, '*lava').rim(56, 58, 18, 24, 22, 2, 'slab');
    m.box(20, 30, h + 18, 14, 18, 9, 'slab');
  } else {
    m.block(20, 20, 17, 56, 56, h * 0.75, wall, options).block(
      30,
      30,
      17 + h * 0.75,
      36,
      36,
      h * 0.25,
      wall,
      { ...options, salt: 3 },
    );
    m.hip(29, 29, 17 + h, 38, 38, dice.pick(['copper', 'ruby', 'shingle']), 0.8);
    for (const [x, y] of [
      [21, 21],
      [72, 21],
      [21, 72],
      [72, 72],
    ])
      m.box(x, y, 17 + Math.floor(h * 0.75), 3, 3, 7, 'bone');
  }
  for (const [x, y] of [
    [4, 4],
    [88, 5],
    [5, 88],
    [88, 88],
    [46, 89],
  ])
    m.thornTree(x, y, 1, 13);
  return m;
}

/** Shops. The awnings are striped, because an awning is. */
function awning(m, x, y, z, w, one, other) {
  for (let along = 0; along < w; along++)
    for (let out = 0; out < 4; out++)
      m.set(x + along, y + out, z - (out >> 1), Math.floor(along / 3) % 2 ? one : other);
}

export function trade(size, grade, look) {
  const dice = new Dice(look * 37 + size * 11 + grade + 5);
  const bright = dice.pick(['red', 'teal', 'violet', 'blue', 'orange']);
  if (size === 1) {
    const h = [10, 17, 25][grade];
    const m = new Model(1, h + 20);
    m.floor('pave', 'slab', 4);
    const wall = dice.pick(['mustard', 'cream', 'rose', 'sky', 'brick', 'mint']);
    m.block(3, 4, 1, 26, 20, h, wall, {
      floor: 8,
      sill: grade ? 11 : 99,
      dark: 0.3,
      trim: 'slab',
      salt: look,
    });
    m.box(4, 5, h + 1, 24, 18, 1, 'tar');
    m.box(5, 23, 2, 9, 1, 5, '*glass').box(18, 23, 2, 9, 1, 5, '*glass').door(14, 23, 1, 4, 7);
    awning(m, 3, 24, 9, 26, bright, 'white');
    m.box(6, 24, h - 1, 20, 1, 4, bright).box(8, 25, h, 16, 1, 2, '*sign');
    const sign = dice.below(4);
    if (sign === 0)
      m.cylinder(16, 14, h + 2, 5, 6, 'white')
        .cylinder(16, 14, h + 8, 4, 1, 'coffee')
        .box(21, 13, h + 3, 3, 2, 4, 'white');
    else if (sign === 1) m.box(14, 12, h + 2, 2, 2, 5, 'iron').ball(15, 13, h + 11, 5, bright);
    else if (sign === 2)
      m.box(8, 13, h + 2, 16, 3, 9, bright).box(10, 15, h + 4, 12, 1, 5, '*sign');
    else m.chimney(22, 7, h + 2, 8);
    m.lamp(2, 29).lamp(29, 29);
    return m;
  }
  if (size === 2) {
    const h = [16, 34, 56][grade] + dice.below(2) * 8;
    const m = new Model(2, h + 30);
    m.floor('pave', 'slab', 8);
    const wall = dice.pick(
      [
        ['brick', 'mustard', 'cream'],
        ['cream', 'teal', 'rose'],
        ['slate', 'teal', 'navy', 'wine'],
      ][grade],
    );
    m.block(6, 6, 1, 52, 46, 14, 'bone', { pane: 8, gap: 3, tall: 8, floor: 20, sill: 3 });
    awning(m, 6, 52, 13, 52, bright, 'white');
    m.block(8, 8, 15, 48, 42, h - 14, wall, {
      glass: grade === 2 ? '*cool' : '*glass',
      dark: 0.25,
      pane: grade === 2 ? 5 : 4,
      gap: grade === 2 ? 1 : 3,
      trim: 'slab',
      salt: look,
    }).box(9, 9, h + 1, 46, 40, 1, 'tar');
    if (dice.chance(0.5))
      m.box(14, 26, h + 2, 36, 3, 3, 'iron')
        .box(12, 25, h + 5, 40, 4, 11, bright)
        .box(15, 28, h + 8, 34, 1, 5, '*sign')
        .box(15, 25, h + 8, 34, 1, 5, '*sign');
    else m.box(16, 16, h + 2, 14, 12, 7, 'gray').cylinder(42, 32, h + 2, 6, 5, 'steel');
    m.door(28, 51, 1, 8, 8).lamp(4, 60).lamp(59, 60).lamp(32, 60);
    return m;
  }
  const h = [44, 78, 118][grade] + dice.below(3) * 8;
  const m = new Model(3, h + 40);
  m.floor('pave', 'slab', 8);
  const wall = dice.pick(
    [
      ['brick', 'mustard'],
      ['teal', 'rose', 'plum'],
      ['navy', 'wine', 'slate', 'teal'],
    ][grade],
  );
  m.block(8, 8, 1, 80, 78, 18, 'bone', {
    pane: 9,
    gap: 3,
    tall: 11,
    floor: 30,
    sill: 3,
    trim: 'slab',
  });
  const glass = grade === 2 ? '*cool' : '*glass';
  m.block(16, 16, 19, 64, 62, h * 0.6, wall, {
    glass,
    dark: 0.25,
    pane: 5,
    gap: 2,
    trim: 'slab',
    salt: look,
  });
  m.block(24, 24, 19 + h * 0.6, 48, 46, h * 0.4 - 18, wall, {
    glass,
    dark: 0.25,
    pane: 5,
    gap: 2,
    trim: 'slab',
    salt: look + 1,
  });
  if (dice.chance(0.5))
    m.hip(24, 24, h + 1, 48, 46, 'gold', 1, 9)
      .box(46, 45, h + 10, 3, 3, 22, 'iron')
      .box(46, 45, h + 32, 3, 3, 3, '*sign');
  else
    m.line(30, 30, h + 2, 22, 22, h + 24, 'bone', 4)
      .line(65, 63, h + 2, 73, 71, h + 24, 'bone', 4)
      .box(38, 38, h + 1, 20, 18, 8, 'gray');
  m.door(42, 85, 1, 12, 12, 'gold').door(44, 85, 1, 8, 10);
  for (const x of [6, 32, 62, 90]) m.lamp(x, 92);
  return m;
}

/** Where the damned are kept. It's all fences and lines: the worst of it isn't fire, it's waiting. */
export function torment(size, grade, look) {
  const dice = new Dice(look * 41 + size * 13 + grade + 9);
  const people = (m, many, x, y, w, d, z = 1) => {
    for (let one = 0; one < many; one++)
      m.figure(
        x + dice.below(w),
        y + dice.below(d),
        z,
        dice.pick(['ghost', 'cloth', 'gray', 'soul']),
      );
  };
  if (size === 1) {
    const m = new Model(1, 44);
    m.floor('basalt', 'cinder', 4).rim(1, 1, 1, 30, 30, 5, 'iron', 2);
    const kind = dice.below(4);
    if (kind === 0) {
      // A pit with a rim of rock, and a very small ladder.
      m.cylinder(16, 16, 1, 12, 4, 'rock')
        .cylinder(16, 16, 1, 9, 4, null)
        .cylinder(16, 16, 0, 9, 1, '*lava');
      people(m, 3 + grade, 4, 26, 22, 3);
      m.line(8, 20, 1, 8, 24, 9, 'wood');
    } else if (kind === 1) {
      // One table, and a chair too few.
      m.block(5, 5, 1, 22, 13, 12 + grade * 6, 'wine', {
        floor: 6,
        sill: 5,
        pane: 2,
        gap: 4,
        tall: 3,
      }).box(5, 5, 13 + grade * 6, 22, 13, 1, 'soot');
      m.box(9, 22, 3, 12, 5, 1, 'wood')
        .box(10, 23, 1, 1, 1, 2, 'wood')
        .box(19, 25, 1, 1, 1, 2, 'wood');
      people(m, 3 + grade, 6, 20, 18, 8);
      m.chimney(20, 8, 13 + grade * 6, 8, 'coal');
    } else if (kind === 2) {
      // A cauldron.
      m.cylinder(16, 15, 3, 6, 4, 'coal', 9)
        .cylinder(16, 15, 7, 9, 6, 'coal')
        .cylinder(16, 15, 12, 8, 1, '*ember')
        .box(12, 11, 1, 8, 8, 2, '*lava');
      m.figure(15, 14, 11, 'soul').figure(12, 16, 11, 'soul');
      m.figure(26, 26, 1, 'red', true).line(29, 26, 1, 29, 26, 11, 'iron');
      if (grade) m.block(3, 3, 1, 8, 8, 10 + grade * 7, 'wine', { pane: 2, gap: 3, floor: 7 });
    } else {
      // A line, back and forth, to a window that's shut.
      for (const y of [8, 14, 20]) m.box(4, y, 1, 22, 1, 3, 'rope');
      for (const y of [10, 16, 22])
        for (let x = 5; x < 26; x += 4 - Math.min(1, grade))
          m.figure(x, y, 1, dice.pick(['ghost', 'cloth', 'gray']));
      m.box(10, 2, 1, 12, 5, 12 + grade * 3, 'plum').box(13, 6, 5, 6, 1, 4, 'soot');
    }
    return m;
  }
  if (size === 2) {
    const h = [22, 34, 50][grade] + dice.below(2) * 6;
    const m = new Model(2, h + 30);
    m.floor('basalt', 'cinder', 8).rim(1, 1, 1, 62, 62, 7, 'iron', 2);
    const wall = dice.pick(['wine', 'char', 'slate', 'plum']);
    m.block(8, 6, 1, 48, 30, h, wall, {
      floor: 10,
      pane: 2,
      gap: 5,
      tall: 5,
      sill: 5,
      dark: 0.15,
      salt: look,
    });
    m.rim(8, 6, h + 1, 48, 30, 3, wall, 3);
    for (const [x, y] of [
      [6, 4],
      [52, 4],
      [6, 32],
      [52, 32],
    ])
      m.box(x, y, 1, 6, 6, h + 5, 'char').hip(x - 1, y - 1, h + 6, 8, 8, 'ruby', 2);
    m.box(26, 35, 1, 12, 2, 13, 'soot').box(29, 36, 4, 6, 1, 6, '*lava');
    if (dice.chance(0.5))
      for (const y of [42, 48, 54]) {
        m.box(8, y, 1, 44, 1, 3, 'rope');
        for (let x = 8; x < 52; x += 6 - grade)
          m.figure(x, y + 2, 1, dice.pick(['ghost', 'cloth', 'gray']));
      }
    else {
      m.box(10, 42, 0, 44, 14, 1, '*lava').box(10, 47, 1, 44, 3, 2, 'rock');
      people(m, 6 + grade * 3, 12, 47, 38, 2, 3);
    }
    m.chimney(16, 14, h + 1, 12, 'coal', 4).figure(56, 57, 1, 'red', true);
    return m;
  }
  const h = [40, 62, 92][grade] + dice.below(2) * 8;
  const m = new Model(3, h + 46);
  m.floor('basalt', 'cinder', 8).rim(1, 1, 1, 94, 94, 9, 'iron', 2);
  const wall = dice.pick(['wine', 'char', 'slate', 'plum']);
  m.box(8, 8, 1, 80, 58, 8, 'rock');
  m.block(12, 12, 9, 72, 50, h * 0.6, wall, {
    floor: 10,
    pane: 2,
    gap: 5,
    tall: 5,
    sill: 4,
    dark: 0.15,
    salt: look,
  }).rim(12, 12, 9 + Math.floor(h * 0.6), 72, 50, 3, wall, 3);
  m.block(28, 20, 9 + h * 0.6, 40, 34, h * 0.4, wall, {
    floor: 10,
    pane: 2,
    gap: 4,
    tall: 5,
    sill: 4,
    salt: look,
  }).rim(28, 20, 9 + h, 40, 34, 3, wall, 3);
  for (const [x, y] of [
    [8, 8],
    [78, 8],
    [8, 56],
    [78, 56],
  ])
    m.box(x, y, 1, 10, 10, Math.floor(h * 0.75) + 8, 'char').hip(
      x - 1,
      y - 1,
      Math.floor(h * 0.75) + 9,
      12,
      12,
      'ruby',
      2,
    );
  m.line(34, 36, h + 9, 26, 36, h + 30, 'bone', 5).line(58, 36, h + 9, 66, 36, h + 30, 'bone', 5);
  m.box(38, 61, 9, 20, 2, 18, 'soot')
    .box(42, 62, 11, 12, 1, 12, '*lava')
    .box(38, 64, 1, 20, 6, 4, 'rock')
    .box(38, 70, 1, 20, 4, 2, 'rock');
  for (const y of [76, 82, 88]) {
    m.box(6, y, 1, 82, 1, 3, 'rope');
    for (let x = 6; x < 88; x += 6 - grade)
      m.figure(x, y + 2, 1, dice.pick(['ghost', 'cloth', 'gray']));
  }
  m.chimney(18, 18, Math.floor(h * 0.6) + 9, 16, 'coal', 6).chimney(
    70,
    18,
    Math.floor(h * 0.6) + 9,
    14,
    'coal',
    6,
  );
  return m;
}

/** Whatever it was, there's nobody in it. */
export function empty(kind, size, grade, look) {
  const full = { quarters, trade, torment }[kind](size, grade, look);
  full.smoke = [];
  return full;
}
