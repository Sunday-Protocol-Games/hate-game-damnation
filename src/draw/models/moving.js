// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The small things that move, or stand about: what drives on the roads, what's seen in the woods, and who comes down
// from upstairs without an appointment. These are measured in cubes, not in tiles.

import { Model } from '../voxels.js';

const car =
  (body, long = 10) =>
  () => {
    const m = new Model(14, 9);
    const start = (14 - long) >> 1;
    m.box(start, 5, 1, long, 5, 3, body)
      .box(start + 3, 5, 4, long - 5, 5, 2, '*cool')
      .box(start + 3, 5, 6, long - 5, 5, 1, body);
    m.box(start + 1, 5, 0, 2, 5, 2, 'coal')
      .box(start + long - 3, 5, 0, 2, 5, 2, 'coal')
      .box(start + long - 1, 5, 2, 1, 1, 1, '*lamp')
      .box(start + long - 1, 9, 2, 1, 1, 1, '*lamp');
    return m;
  };

export const cars = [
  car('red'),
  car('blue'),
  car('cream'),
  car('teal'),
  car('coal'),
  car('mustard'),
  () => {
    // a truck
    const m = new Model(14, 11);
    m.box(0, 4, 1, 9, 6, 8, 'bone')
      .box(9, 4, 1, 4, 6, 6, 'orange')
      .box(12, 5, 4, 1, 4, 2, '*cool')
      .box(1, 4, 0, 2, 6, 2, 'coal')
      .box(9, 4, 0, 2, 6, 2, 'coal');
    return m;
  },
  () => {
    // a bus full of new arrivals
    const m = new Model(16, 11);
    m.box(0, 5, 1, 16, 6, 8, 'orange')
      .box(1, 5, 5, 14, 6, 2, '*cool')
      .box(0, 5, 9, 16, 6, 1, 'white')
      .box(2, 5, 0, 3, 6, 2, 'coal')
      .box(11, 5, 0, 3, 6, 2, 'coal');
    for (let x = 2; x < 14; x += 3) m.box(x, 5, 5, 1, 6, 2, 'soul');
    return m;
  },
];

export const train = () => {
  const m = new Model(28, 12);
  m.box(0, 11, 1, 28, 7, 8, 'wine')
    .box(1, 11, 5, 26, 7, 2, '*glass')
    .box(0, 11, 9, 28, 7, 1, 'soot')
    .box(2, 11, 0, 5, 7, 2, 'coal')
    .box(21, 11, 0, 5, 7, 2, 'coal')
    .box(27, 12, 2, 1, 5, 2, 'brass');
  return m;
};

export const trees = [1, 2, 3].map((thick) => (look) => {
  const m = new Model(1, 34);
  const spots = [
    [14, 13, 22],
    [5, 21, 17],
    [22, 6, 16],
    [22, 23, 18],
    [5, 6, 15],
    [13, 25, 13],
  ];
  for (const [x, y, tall] of spots.slice(0, thick * 2 - (look % 2)))
    m.thornTree(x + (look % 3), y - (look % 2), 0, tall + (look % 4));
  return m;
});

export const pole = () => {
  const m = new Model(1, 34);
  m.box(15, 15, 0, 2, 2, 28, 'dark')
    .box(10, 15, 25, 12, 2, 1, 'dark')
    .box(15, 10, 25, 2, 12, 1, 'dark');
  for (const [x, y] of [
    [10, 15],
    [21, 15],
    [15, 10],
    [15, 21],
  ])
    m.box(x, y, 26, 1, 1, 2, 'white');
  return m;
};

export const rubble = (look) => {
  const m = new Model(1, 12);
  for (let one = 0; one < 11; one++) {
    const [x, y] = [2 + ((one * 13 + look * 5) % 25), 2 + ((one * 19 + look * 3) % 25)];
    m.box(
      x,
      y,
      0,
      2 + (one % 4),
      2 + ((one * 3) % 4),
      1 + (one % 5),
      ['rock', 'brick', 'soot', 'dark', 'slab'][one % 5],
    );
  }
  m.line(8, 8, 0, 14, 12, 10, 'dark', 1);
  return m;
};

const beast = (high, build) => () => {
  const m = new Model(26, high);
  build(m);
  return m;
};

export const creatures = {
  jackalope: beast(24, (m) =>
    m
      .box(8, 9, 1, 9, 8, 7, 'rust')
      .box(15, 9, 5, 7, 8, 7, 'rust')
      .box(21, 11, 6, 2, 4, 3, 'bone')
      .box(6, 11, 4, 3, 4, 4, 'white')
      .box(9, 9, 0, 4, 2, 2, 'rust')
      .box(9, 15, 0, 4, 2, 2, 'rust')
      .box(17, 9, 12, 2, 2, 6, 'rose')
      .box(17, 15, 12, 2, 2, 6, 'rose')
      .line(19, 11, 12, 20, 10, 20, 'bone')
      .line(19, 14, 12, 20, 15, 20, 'bone')
      .box(21, 10, 9, 1, 1, 1, 'coal')
      .box(21, 15, 9, 1, 1, 1, 'coal')
      .line(20, 9, 17, 22, 8, 19, 'bone')
      .line(20, 16, 17, 22, 17, 19, 'bone'),
  ),
  squonk: beast(18, (m) =>
    m
      .ball(11, 13, 6, 7, 'rose')
      .box(15, 8, 3, 7, 10, 8, 'rose')
      .box(21, 11, 4, 2, 4, 3, 'pink')
      .box(16, 7, 8, 3, 2, 5, 'rose')
      .box(16, 17, 8, 3, 2, 5, 'rose')
      .box(21, 9, 7, 1, 2, 1, 'coal')
      .box(21, 15, 7, 1, 2, 1, 'coal')
      .box(22, 15, 2, 1, 1, 4, '*cool')
      .cylinder(22, 13, 0, 4, 1, '*cool')
      .box(8, 7, 10, 2, 2, 2, 'brick')
      .box(11, 17, 9, 2, 2, 2, 'brick'),
  ),
  bigfoot: beast(36, (m) =>
    m
      .box(9, 9, 0, 5, 4, 12, 'dark')
      .box(14, 14, 0, 5, 4, 12, 'dark')
      .box(8, 8, 11, 10, 11, 14, 'wood')
      .box(10, 10, 24, 8, 8, 8, 'wood')
      .box(17, 11, 26, 1, 5, 4, 'sand')
      .box(18, 11, 28, 1, 1, 1, 'coal')
      .box(18, 15, 28, 1, 1, 1, 'coal')
      .line(10, 6, 22, 18, 5, 12, 'wood', 3)
      .line(12, 19, 22, 5, 20, 13, 'wood', 3),
  ),
  trout: beast(20, (m) =>
    m
      .box(8, 9, 2, 10, 8, 9, 'white')
      .box(9, 8, 4, 8, 10, 6, 'white')
      .box(16, 10, 5, 7, 6, 6, 'olive')
      .box(22, 11, 6, 1, 4, 2, 'pink')
      .box(20, 9, 8, 1, 1, 1, 'coal')
      .box(20, 16, 8, 1, 1, 1, 'coal')
      .box(4, 11, 4, 5, 4, 4, 'olive')
      .box(2, 11, 7, 3, 4, 5, 'pink')
      .cylinder(12, 13, 0, 9, 1, '*ember'),
  ),
  hoopsnake: beast(26, (m) => {
    for (let turn = 0; turn < 80; turn++)
      m.box(
        Math.round(12 + Math.cos(turn / 12.7) * 10),
        11,
        Math.round(11 + Math.sin(turn / 12.7) * 10),
        3,
        4,
        3,
        turn % 12 < 6 ? 'violet' : 'cream',
      );
    m.box(18, 10, 17, 6, 6, 5, 'violet')
      .box(23, 11, 20, 1, 1, 1, 'white')
      .box(23, 14, 20, 1, 1, 1, 'white');
  }),
  devil: beast(34, (m) =>
    m
      .box(7, 10, 10, 11, 7, 7, 'brick')
      .box(7, 10, 0, 2, 2, 10, 'brick')
      .box(7, 15, 0, 2, 2, 10, 'brick')
      .box(16, 10, 0, 2, 2, 10, 'brick')
      .box(16, 15, 0, 2, 2, 10, 'brick')
      .box(16, 11, 16, 4, 5, 10, 'brick')
      .box(18, 11, 23, 8, 5, 5, 'brick')
      .box(24, 12, 25, 1, 3, 1, 'coal')
      .box(14, 12, 18, 3, 3, 9, 'coal')
      .line(12, 9, 17, 9, 1, 26, 'wine', 2)
      .line(12, 17, 17, 9, 24, 26, 'wine', 2)
      .line(11, 9, 17, 4, 2, 20, 'wine', 2)
      .line(11, 17, 17, 4, 23, 20, 'wine', 2)
      .line(7, 13, 15, 1, 13, 9, 'brick'),
  ),
  wampus: beast(20, (m) => {
    m.box(4, 9, 4, 15, 8, 7, 'mustard');
    for (const x of [5, 11, 17])
      m.box(x, 9, 0, 2, 2, 5, 'mustard')
        .box(x, 15, 0, 2, 2, 5, 'mustard')
        .box(x, 9, 10, 1, 8, 1, 'coal');
    m.box(17, 8, 7, 7, 10, 8, 'mustard')
      .box(18, 8, 15, 2, 3, 3, 'mustard')
      .box(18, 15, 15, 2, 3, 3, 'mustard')
      .box(23, 10, 11, 1, 2, 1, '*screen')
      .box(23, 14, 11, 1, 2, 1, '*screen')
      .line(4, 12, 9, 0, 12, 17, 'coal', 2);
  }),
  serpent: beast(34, (m) =>
    m
      .box(15, 11, 0, 5, 5, 24, 'green')
      .box(15, 10, 23, 9, 7, 6, 'green')
      .box(23, 11, 26, 1, 1, 1, 'coal')
      .box(23, 15, 26, 1, 1, 1, 'coal')
      .dome(8, 13, 0, 5, 'green', 1.3)
      .dome(1, 13, 0, 3, 'green', 1.2)
      .box(16, 13, 29, 2, 1, 3, 'leaf')
      .cylinder(17, 13, 0, 5, 1, '*ember'),
  ),
  yeti: beast(34, (m) =>
    m
      .box(8, 7, 0, 5, 5, 8, 'white')
      .box(8, 14, 0, 5, 5, 8, 'white')
      .box(6, 5, 6, 12, 16, 16, 'white')
      .box(8, 8, 21, 10, 10, 9, 'white')
      .box(18, 9, 22, 1, 8, 6, 'sky')
      .box(19, 10, 25, 1, 2, 2, 'coal')
      .box(19, 14, 25, 1, 2, 2, 'coal')
      .box(8, 2, 9, 6, 4, 12, 'white')
      .box(8, 20, 9, 6, 4, 12, 'white'),
  ),
  chupacabra: beast(22, (m) =>
    m
      .box(7, 9, 2, 9, 8, 9, 'slate')
      .box(14, 8, 9, 9, 10, 8, 'slate')
      .box(15, 3, 13, 2, 6, 5, 'rose')
      .box(15, 17, 13, 2, 6, 5, 'rose')
      .box(22, 10, 13, 1, 2, 2, 'coal')
      .box(22, 14, 13, 1, 2, 2, 'coal')
      .box(22, 11, 8, 1, 1, 2, 'white')
      .box(22, 14, 8, 1, 1, 2, 'white')
      .box(8, 12, 11, 2, 2, 4, 'bone')
      .box(11, 12, 11, 2, 2, 4, 'bone')
      .box(14, 12, 17, 2, 2, 4, 'bone')
      .box(8, 9, 0, 3, 3, 3, 'slate')
      .box(8, 14, 0, 3, 3, 3, 'slate'),
  ),
  kraken: beast(30, (m) => {
    m.ball(12, 13, 14, 9, 'orange')
      .box(19, 9, 12, 2, 3, 4, 'coal')
      .box(19, 14, 12, 2, 3, 4, 'coal')
      .box(20, 9, 15, 1, 1, 1, 'white')
      .box(20, 14, 15, 1, 1, 1, 'white');
    for (const [x, y] of [
      [2, 2],
      [22, 2],
      [2, 22],
      [22, 22],
      [24, 12],
      [0, 12],
    ])
      m.line(12, 13, 6, x, y, 1, 'orange', 3).line(x, y, 1, x, y, 6, 'rose', 2);
  }),
};

/** Somebody from upstairs: ten times as tall as a house, very bright, and with a list. */
export const angel = () => {
  const m = new Model(60, 96);
  m.box(24, 24, 0, 12, 12, 34, 'white')
    .cylinder(30, 30, 0, 13, 30, 'white', 8)
    .box(22, 21, 32, 14, 18, 24, 'white')
    .box(23, 25, 56, 10, 10, 11, 'sand')
    .box(22, 24, 62, 10, 12, 7, '*halo');
  for (let turn = 0; turn < 50; turn++)
    m.box(
      Math.round(28 + Math.cos(turn / 8) * 9),
      Math.round(30 + Math.sin(turn / 8) * 9),
      76,
      2,
      2,
      2,
      '*halo',
    );
  for (const side of [-1, 1])
    for (let feather = 0; feather < 9; feather++)
      m.line(
        28 - side * 6,
        28 + side * 6,
        52,
        27 - side * (11 + feather * 1.6),
        27 + side * (11 + feather * 1.6),
        74 - feather * 6,
        feather % 2 ? 'white' : 'snow',
        4,
      );
  m.line(34, 40, 52, 44, 42, 40, 'white', 5)
    .box(43, 38, 36, 2, 9, 12, 'bone')
    .box(45, 39, 38, 1, 7, 8, 'white')
    .line(34, 20, 52, 42, 16, 44, 'white', 5)
    .line(41, 16, 42, 43, 16, 46, 'gold', 3)
    .line(43, 16, 47, 55, 12, 74, '*core', 2);
  // Flames lick up along both sides of the blade, green and blue in turn
  for (let step = 0; step < 9; step++) {
    const along = 0.06 + step * 0.11;
    const [x, y, z] = [43 + 12 * along, 16 - 4 * along, 47 + 27 * along];
    const long = 5 - step * 0.25;
    m.line(x + 2, y - 1, z, x + 3.5, y - 1.5, z + long, step % 2 ? '*skyfire' : '*emerald', 2);
    m.line(x - 2, y + 2, z, x - 1.5, y + 2.5, z + long, step % 2 ? '*emerald' : '*skyfire', 2);
  }
  m.line(55, 12, 74, 57, 11, 80, '*emerald', 2);
  return m;
};
