// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Everything that a Commissioner orders by name: one function for each, with the same name as in the catalog.

import { Model } from '../voxels.js';

const yard = (size, high, one = 'pave', other = 'slab') =>
  new Model(size, high).floor(one, other, 8);

export const works = {
  burner() {
    const m = yard(3, 110, 'cinder', 'basalt');
    m.block(8, 10, 1, 60, 46, 34, 'brick', {
      pane: 5,
      gap: 4,
      tall: 14,
      floor: 40,
      sill: 10,
      trim: 'slab',
    }).gable(7, 9, 35, 62, 48, 'tar', { along: 'x', steep: 0.5, wall: 'brick' });
    for (const x of [16, 36, 56])
      m.cylinder(x, 20, 34, 6, 60, 'rust', 4)
        .cylinder(x, 20, 90, 5, 4, 'soot')
        .smoke.push([x, 20, 94]);
    m.box(72, 12, 1, 16, 20, 20, 'iron').box(74, 31, 4, 12, 1, 10, '*lava');
    m.hip(8, 62, 1, 34, 28, 'gold', 0.9).hip(46, 64, 1, 24, 24, 'mustard', 0.8);
    m.line(26, 74, 12, 60, 34, 34, 'iron', 3).box(74, 60, 1, 14, 24, 9, 'dark');
    return m;
  },
  treadmill() {
    const m = yard(2, 40, 'basalt', 'cinder');
    m.block(4, 4, 1, 22, 26, 20, 'slate', { pane: 3, gap: 3 })
      .box(5, 5, 21, 20, 24, 1, 'tar')
      .chimney(8, 8, 21, 8, 'iron');
    // Three wheels with somebody in each.
    for (const y of [12, 32, 52]) {
      for (let turn = 0; turn < 60; turn++) {
        const [dx, dz] = [Math.cos(turn / 9.55) * 11, Math.sin(turn / 9.55) * 11];
        m.box(
          Math.round(45 + dx),
          y - 4,
          Math.round(13 + dz),
          2,
          8,
          2,
          turn % 6 < 3 ? 'wood' : 'dark',
        );
      }
      m.figure(45, y - 1, 3, 'soul')
        .box(45, y + 4, 1, 2, 2, 13, 'iron')
        .box(45, y - 6, 1, 2, 2, 13, 'iron');
    }
    m.box(6, 38, 1, 18, 18, 6, 'iron').box(9, 41, 7, 12, 12, 1, '*ember');
    return m;
  },
  tap() {
    const m = yard(2, 60, 'rock', 'cinder');
    m.cylinder(32, 30, 1, 18, 6, 'iron')
      .cylinder(32, 30, 7, 14, 14, 'steel')
      .cylinder(32, 30, 21, 15, 2, 'brass')
      .dome(32, 30, 23, 13, 'copper');
    m.box(30, 28, 35, 5, 5, 8, 'iron');
    // The tap itself, dripping.
    m.box(28, 44, 14, 8, 14, 6, 'brass')
      .box(29, 54, 6, 6, 6, 10, 'brass')
      .box(31, 56, 1, 2, 2, 5, '*lava')
      .cylinder(32, 57, 0, 6, 2, '*lava');
    m.box(22, 47, 21, 20, 3, 3, 'red').box(30, 46, 18, 4, 4, 4, 'brass');
    for (const x of [6, 54]) m.box(x, 8, 1, 6, 48, 6, 'rust').box(x + 1, 9, 7, 4, 46, 1, '*ember');
    m.smoke.push([32, 30, 43]);
    return m;
  },
  meeting() {
    const m = yard(3, 90, 'pave', 'slab');
    // An office block, with the heat of the discussion coming out at the top.
    m.block(10, 10, 1, 76, 60, 44, 'gray', {
      glass: '*cool',
      pane: 8,
      gap: 2,
      tall: 5,
      trim: 'slab',
    }).box(11, 11, 45, 74, 58, 1, 'tar');
    m.cylinder(48, 40, 46, 24, 8, 'slate').dome(48, 40, 54, 22, '*ember', 0.7);
    for (let angle = 0; angle < 8; angle++)
      m.line(
        48 + Math.cos(angle * 0.785) * 22,
        40 + Math.sin(angle * 0.785) * 22,
        54,
        48,
        40,
        71,
        'iron',
        2,
      );
    m.box(47, 39, 70, 3, 3, 12, 'iron').smoke.push([48, 40, 82]);
    m.box(34, 72, 1, 30, 10, 2, 'slab').door(42, 69, 1, 12, 12).box(30, 70, 14, 36, 8, 2, 'blue');
    for (const x of [16, 24, 70, 78]) m.figure(x, 80, 1, 'navy', true);
    return m;
  },
  thread() {
    const m = yard(3, 100, 'slab', 'white');
    m.block(8, 8, 1, 80, 34, 26, 'white', { glass: '*screen', pane: 5, gap: 3, trim: 'steel' }).box(
      9,
      9,
      27,
      78,
      32,
      1,
      'tar',
    );
    // Two cooling towers. Nothing cools.
    for (const x of [28, 68]) {
      m.cylinder(x, 64, 1, 17, 26, 'bone', 12)
        .cylinder(x, 64, 27, 12, 16, 'bone', 14)
        .cylinder(x, 64, 41, 11, 3, '*ember');
      m.smoke.push([x, 64, 44]);
    }
    for (let up = 28; up < 80; up += 1) m.box(47, 23, up, 3, 3, 1, up % 8 < 4 ? 'red' : 'white');
    m.box(42, 23, 62, 13, 2, 2, 'steel')
      .box(38, 23, 72, 21, 2, 2, 'steel')
      .box(47, 23, 80, 3, 3, 3, '*sign');
    m.box(14, 86, 1, 68, 4, 5, 'blue');
    return m;
  },
  roaster() {
    const m = yard(2, 60);
    m.block(5, 6, 1, 34, 34, 18, 'wood', { pane: 4, gap: 4 }).gable(4, 5, 19, 36, 36, 'tile', {
      along: 'y',
      wall: 'wood',
      steep: 0.8,
    });
    m.cylinder(50, 18, 1, 9, 26, 'copper')
      .dome(50, 18, 27, 9, 'brass')
      .box(49, 17, 35, 3, 3, 6, 'brass')
      .smoke.push([50, 18, 41]);
    m.box(8, 46, 1, 14, 10, 7, 'rope')
      .box(24, 48, 1, 12, 9, 6, 'rope')
      .box(12, 48, 8, 12, 7, 5, 'rope');
    m.cylinder(50, 46, 1, 8, 7, 'dark').cylinder(50, 46, 7, 7, 1, 'coffee').door(19, 39, 1, 7, 10);
    return m;
  },
  percolator() {
    const m = yard(1, 44);
    m.cylinder(16, 16, 1, 9, 4, 'iron')
      .cylinder(16, 16, 5, 9, 18, 'steel', 7)
      .cylinder(16, 16, 23, 7, 2, 'coal')
      .dome(16, 16, 25, 5, '*cool')
      .box(15, 15, 30, 2, 2, 3, 'coal');
    m.line(23, 15, 9, 29, 15, 20, 'steel', 2)
      .box(5, 15, 9, 3, 2, 12, 'coal')
      .box(12, 22, 1, 8, 5, 1, '*ember');
    m.smoke.push([29, 16, 22]);
    return m;
  },
  espresso() {
    const m = yard(2, 70, 'slab', 'white');
    m.box(6, 10, 1, 52, 34, 8, 'steel')
      .block(6, 10, 9, 52, 24, 26, 'red', { pane: 3, gap: 5, tall: 4, floor: 12 })
      .box(6, 10, 35, 52, 34, 5, 'steel')
      .rim(6, 10, 40, 52, 34, 3, 'brass');
    for (const x of [16, 40])
      m.box(x, 34, 26, 9, 8, 7, 'steel')
        .box(x + 3, 40, 22, 3, 12, 3, 'coal')
        .box(x + 3, 37, 13, 3, 3, 9, 'coffee')
        .cylinder(x + 4, 39, 9, 5, 6, 'white');
    m.cylinder(18, 24, 41, 5, 5, 'white')
      .cylinder(32, 24, 41, 5, 5, 'white')
      .cylinder(46, 24, 41, 5, 5, 'white')
      .dome(32, 22, 46, 5, 'brass')
      .box(31, 21, 51, 2, 2, 9, 'gold');
    m.smoke.push([12, 14, 44], [52, 14, 44]);
    m.figure(20, 54, 1, 'teal', true)
      .figure(28, 55, 1, 'plum', true)
      .figure(36, 54, 1, 'brick', true);
    return m;
  },
  stokers() {
    const m = yard(2, 70);
    m.block(6, 8, 1, 38, 36, 22, 'red', { pane: 4, gap: 4, sill: 13, floor: 30 })
      .box(7, 9, 23, 36, 34, 1, 'tar')
      .rim(6, 8, 23, 38, 36, 3, 'white');
    for (const x of [9, 27])
      m.box(x, 43, 1, 13, 1, 11, 'bone').box(x + 1, 43, 2, 11, 1, 8, '*lamp');
    m.box(46, 12, 1, 12, 12, 44, 'brick')
      .box(45, 11, 45, 14, 14, 3, 'slab')
      .rim(46, 12, 48, 12, 12, 6, 'brass', 3)
      .box(49, 15, 48, 6, 6, 5, '*flame')
      .hip(45, 11, 54, 14, 14, 'copper', 1.2);
    // The engine. It's a fire engine: it brings the fire.
    m.box(13, 50, 2, 24, 9, 7, 'red')
      .box(31, 50, 9, 6, 9, 4, '*cool')
      .box(14, 52, 9, 15, 5, 3, '*ember')
      .box(16, 58, 1, 4, 1, 4, 'coal')
      .box(30, 58, 1, 4, 1, 4, 'coal');
    return m;
  },
  morale() {
    const m = yard(2, 60, 'pave', 'gray');
    m.block(6, 8, 1, 52, 32, 26, 'slate', { pane: 3, gap: 4, floor: 9, dark: 0.5 })
      .box(7, 9, 27, 50, 30, 1, 'tar')
      .rim(6, 8, 27, 52, 32, 2, 'gray');
    m.box(24, 40, 1, 16, 6, 14, 'gray').box(22, 38, 15, 20, 9, 2, 'char').door(28, 45, 1, 8, 9);
    // A gray cloud on the roof. It's on the staff.
    m.ball(24, 22, 40, 7, 'cloth')
      .ball(34, 20, 43, 9, 'white')
      .ball(43, 23, 39, 6, 'cloth')
      .box(33, 20, 27, 2, 2, 8, 'iron');
    for (const [x, y] of [
      [26, 24],
      [31, 20],
      [36, 24],
      [42, 20],
    ])
      m.box(x, y, 30, 1, 1, 3, 'sky');
    m.box(8, 50, 2, 16, 8, 6, 'navy')
      .box(18, 50, 8, 6, 8, 3, '*cool')
      .box(10, 57, 1, 3, 1, 3, 'coal')
      .box(19, 57, 1, 3, 1, 3, 'coal');
    return m;
  },
  school() {
    const m = yard(2, 56, 'lawn', 'moss');
    m.block(6, 10, 1, 52, 24, 20, 'brick', { pane: 5, gap: 3 }).gable(5, 9, 21, 54, 26, 'shingle', {
      along: 'x',
      wall: 'brick',
      steep: 0.7,
    });
    m.box(26, 32, 1, 12, 8, 26, 'cream')
      .hip(25, 31, 27, 14, 10, 'ruby', 2)
      .box(31, 35, 37, 2, 2, 6, 'gold')
      .cylinder(32, 39, 18, 0, 1, 'white')
      .door(29, 39, 1, 6, 9)
      .box(29, 39, 17, 6, 1, 6, 'white');
    m.box(6, 44, 0, 22, 16, 1, 'sand')
      .line(10, 48, 1, 10, 48, 9, 'red', 1)
      .line(20, 48, 1, 20, 48, 9, 'red', 1)
      .box(10, 48, 9, 11, 1, 1, 'red')
      .box(13, 48, 3, 4, 2, 1, 'blue');
    for (const [x, c] of [
      [40, 'imp'],
      [46, 'violet'],
      [52, 'orange'],
    ])
      m.box(x, 52, 1, 2, 2, 3, c).box(x, 52, 4, 2, 2, 2, 'skin');
    return m;
  },
  college() {
    const m = yard(3, 90, 'lawn', 'moss');
    m.block(8, 10, 1, 80, 24, 28, 'bone', { pane: 3, gap: 3, tall: 6, floor: 10 }).gable(
      7,
      9,
      29,
      82,
      26,
      'copper',
      { along: 'x', wall: 'bone', steep: 0.8 },
    );
    m.block(8, 34, 1, 20, 50, 24, 'bone', { pane: 3, gap: 3, tall: 6, floor: 10 }).gable(
      7,
      34,
      25,
      22,
      51,
      'copper',
      { along: 'y', wall: 'bone', steep: 0.8 },
    );
    m.block(40, 14, 1, 16, 24, 54, 'cream', { pane: 3, gap: 3, tall: 6, floor: 11 })
      .box(42, 37, 40, 12, 1, 12, 'white')
      .line(48, 37, 46, 48, 37, 51, 'coal')
      .hip(39, 13, 55, 18, 26, 'shingle', 2.2);
    m.box(30, 40, 0, 58, 3, 1, 'slab')
      .box(56, 40, 0, 3, 50, 1, 'slab')
      .box(66, 56, 1, 10, 10, 4, 'slab')
      .box(69, 59, 5, 4, 4, 14, 'coal')
      .box(68, 58, 17, 6, 6, 5, 'coal');
    for (const [x, y] of [
      [36, 52],
      [42, 76],
      [80, 78],
      [84, 50],
    ])
      m.thornTree(x, y, 1, 16);
    for (const [x, y] of [
      [50, 60],
      [54, 70],
      [62, 80],
    ])
      m.figure(x, y, 1, 'coal', true).box(x - 1, y - 1, 7, 4, 4, 1, 'coal');
    return m;
  },
  infirmary() {
    const m = yard(2, 56, 'slab', 'white');
    m.block(6, 8, 1, 52, 26, 32, 'white', { pane: 4, gap: 3, glass: '*cool', trim: 'mint' })
      .block(20, 34, 1, 24, 14, 14, 'white', { pane: 4, gap: 3, floor: 20 })
      .box(21, 35, 15, 22, 12, 1, 'mint')
      .box(7, 9, 33, 50, 24, 1, 'tar');
    // A pair of horns, in green: nobody here is entitled to a cross.
    m.line(28, 33, 20, 25, 33, 28, 'green', 3)
      .line(35, 33, 20, 38, 33, 28, 'green', 3)
      .box(28, 33, 19, 10, 2, 3, 'green');
    m.box(28, 48, 0, 8, 16, 1, 'pave')
      .door(28, 47, 1, 8, 9, '*cool')
      .cylinder(46, 20, 34, 8, 1, 'gray')
      .cylinder(46, 20, 35, 5, 1, 'yellow');
    m.box(6, 50, 2, 16, 8, 7, 'white')
      .box(6, 57, 4, 16, 1, 2, 'green')
      .box(17, 50, 6, 5, 8, 3, '*cool')
      .box(9, 50, 9, 3, 3, 2, '*sign');
    return m;
  },
  garden() {
    const m = new Model(1, 24).floor('lawn');
    m.box(14, 0, 0, 4, 32, 1, 'sand')
      .box(0, 14, 0, 32, 4, 1, 'sand')
      .cylinder(16, 16, 1, 6, 3, 'slab')
      .cylinder(16, 16, 3, 5, 1, '*lava')
      .box(15, 15, 3, 2, 2, 6, 'slab')
      .box(15, 15, 9, 2, 2, 2, '*ember');
    for (const [x, y] of [
      [4, 4],
      [24, 4],
      [4, 24],
      [24, 24],
    ])
      m.box(x - 1, y - 1, 1, 6, 6, 2, 'hedge')
        .box(x, y, 3, 1, 1, 1, 'bloom')
        .box(x + 3, y + 1, 3, 1, 1, 1, 'yellow')
        .box(x + 1, y + 3, 3, 1, 1, 1, 'bloom');
    m.thornTree(8, 22, 1, 13);
    return m;
  },
  park() {
    const m = new Model(3, 40).floor('lawn');
    m.box(44, 0, 0, 7, 96, 1, 'sand')
      .box(0, 44, 0, 96, 7, 1, 'sand')
      .cylinder(24, 70, 0, 17, 1, 'sand')
      .cylinder(24, 70, 0, 14, 1, '*lava')
      .cylinder(22, 72, 1, 4, 1, 'rock');
    m.cylinder(48, 48, 1, 9, 2, 'slab');
    for (const [x, y] of [
      [41, 41],
      [53, 41],
      [41, 53],
      [53, 53],
    ])
      m.box(x, y, 3, 2, 2, 12, 'white');
    m.cylinder(48, 48, 15, 10, 2, 'white').dome(48, 48, 17, 9, 'ruby', 0.7);
    for (const [x, y, t] of [
      [8, 8, 20],
      [28, 10, 16],
      [14, 28, 18],
      [68, 10, 20],
      [84, 24, 17],
      [62, 28, 15],
      [66, 66, 20],
      [84, 80, 18],
      [62, 86, 16],
      [84, 60, 15],
      [6, 88, 15],
    ])
      m.thornTree(x, y, 1, t);
    m.box(70, 76, 3, 8, 3, 1, 'wood')
      .box(70, 78, 4, 8, 1, 3, 'wood')
      .figure(57, 62, 1, 'teal', true)
      .figure(36, 56, 1, 'pink', true)
      .box(33, 57, 1, 3, 1, 2, 'coal');
    return m;
  },
  beach() {
    const m = new Model(2, 26).floor('sand');
    const parasol = (x, y, c) =>
      m
        .box(x, y, 1, 1, 1, 10, 'white')
        .cylinder(x + 0.5, y + 0.5, 10, 6, 1, c)
        .cylinder(x + 0.5, y + 0.5, 11, 4, 1, 'white')
        .cylinder(x + 0.5, y + 0.5, 12, 2, 1, c);
    parasol(14, 14, 'red');
    parasol(44, 20, 'teal');
    parasol(24, 46, 'yellow');
    for (const [x, y, c, s] of [
      [18, 18, 'blue', 'skin'],
      [48, 25, 'pink', 'imp'],
      [28, 51, 'white', 'violet'],
      [44, 48, 'green', 'skin'],
    ])
      m.box(x, y, 1, 5, 12, 1, c)
        .box(x + 1, y + 3, 2, 3, 8, 2, s)
        .box(x + 1, y + 1, 2, 3, 2, 2, s);
    m.box(8, 34, 1, 7, 7, 3, 'sand')
      .box(9, 35, 4, 5, 5, 3, 'sand')
      .box(11, 37, 7, 1, 1, 4, 'red')
      .box(52, 6, 1, 8, 8, 14, 'white')
      .hip(51, 5, 15, 10, 10, 'red');
    return m;
  },
  kennel() {
    const m = yard(3, 50, 'lawn', 'moss');
    m.rim(2, 2, 1, 92, 92, 5, 'white', 3);
    const house = (x, y, wall) =>
      m
        .box(x, y, 1, 22, 18, 12, wall)
        .gable(x - 1, y - 1, 13, 24, 20, 'tile', { along: 'y', wall })
        .cylinder(x + 11, y + 17, 1, 5, 9, 'soot');
    house(8, 8, 'cream');
    house(38, 8, 'mint');
    house(68, 8, 'sky');
    // Good dogs. Each of them has three heads, and gets three of everything.
    const dog = (x, y, c) => {
      m.box(x, y, 4, 12, 6, 6, c)
        .box(x, y, 1, 2, 2, 3, c)
        .box(x + 10, y, 1, 2, 2, 3, c)
        .box(x, y + 4, 1, 2, 2, 3, c)
        .box(x + 10, y + 4, 1, 2, 2, 3, c)
        .line(x - 1, y + 2, 9, x - 3, y + 2, 13, c);
      for (const side of [-3, 1, 5])
        m.box(x + 11, y + side, 8, 5, 4, 4, c)
          .box(x + 11, y + side, 12, 1, 1, 2, c)
          .box(x + 11, y + side + 3, 12, 1, 1, 2, c)
          .box(x + 15, y + side + 1, 9, 2, 2, 1, 'coal');
    };
    dog(18, 44, 'coal');
    dog(56, 60, 'rust');
    dog(24, 74, 'bone');
    m.ball(48, 48, 3, 3, 'red')
      .box(78, 40, 1, 6, 6, 10, 'red')
      .box(76, 80, 1, 10, 6, 2, 'steel')
      .box(10, 62, 1, 7, 2, 1, 'white');
    return m;
  },
  arena() {
    const m = yard(4, 60);
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++) {
        const far = Math.hypot((x - 63.5) / 60, (y - 63.5) / 54);
        if (far > 1 || far < 0.58) continue;
        const h = Math.round(6 + ((far - 0.58) / 0.42) * 34);
        const isAisle = Math.floor((Math.atan2(y - 63.5, x - 63.5) + 4) * 5) % 4 === 0;
        for (let z = 1; z <= h; z++)
          m.set(
            x,
            y,
            z,
            far > 0.96
              ? Math.floor(z / 9) % 2
                ? 'bone'
                : 'slab'
              : z < h
                ? 'gray'
                : isAisle
                  ? 'slab'
                  : ['red', 'mustard', 'teal', 'plum', 'white'][(x * 7 + y * 13) % 5],
          );
      }
    for (let y = 30; y < 98; y++)
      for (let x = 28; x < 100; x++)
        if (Math.hypot((x - 63.5) / 60, (y - 63.5) / 54) < 0.56)
          m.set(x, y, 0, Math.floor(x / 8) % 2 ? 'lawn' : 'leaf');
    m.box(63, 32, 0, 1, 64, 1, 'white')
      .cylinder(64, 64, 0, 7, 1, 'white')
      .cylinder(64, 64, 0, 6, 1, 'leaf')
      .ball(66, 62, 3, 2, 'orange');
    for (const [x, y] of [
      [10, 10],
      [114, 10],
      [10, 114],
      [114, 114],
    ])
      m.box(x, y, 1, 4, 4, 46, 'iron')
        .box(x - 3, y - 1, 47, 10, 6, 7, 'steel')
        .box(x - 2, y - 1, 48, 8, 6, 5, '*lamp');
    return m;
  },
  line() {
    const m = new Model(2, 34).floor('gray', 'slab', 8);
    m.box(22, 3, 1, 20, 9, 16, 'plum')
      .box(20, 2, 17, 24, 11, 2, 'char')
      .box(26, 11, 6, 12, 1, 7, 'soot')
      .box(27, 12, 13, 10, 1, 3, '*sign');
    for (const y of [18, 26, 34, 42, 50, 58]) {
      const isEven = (y - 18) % 16 === 0;
      m.box(isEven ? 4 : 10, y, 3, 50, 1, 1, 'red');
      for (let x = isEven ? 4 : 10; x <= (isEven ? 54 : 60); x += 10)
        m.box(x, y, 1, 1, 1, 4, 'brass');
      for (let x = 6; x < 58; x += 5)
        if ((x * 7 + y) % 11 > 1)
          m.figure(x, y + 3, 1, ['ghost', 'cloth', 'gray', 'soul'][(x + y) % 4]);
    }
    return m;
  },
  speaker() {
    const m = new Model(1, 56).floor('basalt', 'cinder', 4);
    m.box(15, 15, 1, 3, 3, 36, 'iron').box(12, 12, 1, 9, 9, 3, 'slab');
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ])
      for (let out = 0; out < 9; out++) {
        const wide = 1 + Math.floor(out * 0.6);
        m.box(
          16 + dx * (out + 2) - (dx ? 0 : wide),
          16 + dy * (out + 2) - (dy ? 0 : wide),
          40 - wide,
          dx ? 1 : wide * 2,
          dy ? 1 : wide * 2,
          wide * 2,
          out === 8 ? 'coal' : 'steel',
        );
      }
    m.box(15, 15, 37, 3, 3, 8, 'iron')
      .box(15, 15, 45, 3, 3, 2, '*sign')
      .figure(5, 25, 1, 'ghost')
      .figure(25, 24, 1, 'cloth')
      .figure(24, 5, 1, 'gray');
    return m;
  },
  cartyard() {
    const m = new Model(2, 24).floor('soot', 'coal', 8);
    m.rim(2, 2, 1, 60, 60, 4, 'yellow', 4);
    const cart = (x, y, c) =>
      m
        .box(x, y, 4, 7, 5, 1, 'steel')
        .rim(x, y, 4, 7, 5, 4, 'steel')
        .box(x - 1, y, 8, 1, 5, 1, c)
        .box(x, y, 1, 1, 1, 3, 'iron')
        .box(x + 6, y, 1, 1, 1, 3, 'iron')
        .box(x, y + 4, 1, 1, 1, 3, 'iron')
        .box(x + 6, y + 4, 2, 1, 1, 2, c);
    for (let row = 0; row < 3; row++)
      for (let one = 0; one < 5; one++)
        cart(8 + one * 5, 8 + row * 9, ['red', 'blue', 'green'][row]);
    for (const [x, y] of [
      [42, 12],
      [50, 26],
      [14, 44],
      [34, 50],
      [48, 46],
    ])
      cart(x, y, 'orange').figure(x - 4, y + 2, 1, 'cloth');
    return m;
  },
  hold() {
    const m = yard(2, 74, 'pave', 'gray');
    m.block(8, 6, 1, 48, 30, 26, 'mustard', { pane: 3, gap: 4, floor: 9 }).box(
      9,
      7,
      27,
      46,
      28,
      1,
      'tar',
    );
    // A telephone, off the hook since 1962.
    m.box(16, 10, 28, 32, 22, 10, 'red')
      .box(20, 12, 38, 24, 18, 5, 'red')
      .cylinder(32, 25, 43, 7, 1, 'white')
      .cylinder(32, 25, 43, 3, 2, 'red');
    m.box(12, 13, 48, 40, 6, 5, 'red')
      .box(10, 11, 42, 9, 10, 7, 'red')
      .box(45, 11, 42, 9, 10, 7, 'red');
    m.line(48, 30, 32, 58, 46, 1, 'coal', 1).line(58, 46, 1, 30, 54, 1, 'coal', 1);
    for (let x = 8; x < 56; x += 7) m.figure(x, 48, 1, ['ghost', 'cloth', 'gray'][x % 3]);
    return m;
  },
  blowers() {
    const m = new Model(2, 34).floor('lawn', 'moss', 8);
    m.box(6, 6, 1, 22, 16, 11, 'gray')
      .box(5, 5, 12, 24, 18, 2, 'tar')
      .box(10, 21, 1, 12, 1, 8, 'soot');
    // Four operators, one pile, and it's never finished.
    m.hip(26, 28, 1, 18, 16, 'orange', 0.7).hip(30, 32, 4, 10, 8, 'thatch', 0.8);
    for (const [x, y, dx, dy] of [
      [16, 34, 1, 0],
      [52, 34, -1, 0],
      [34, 52, 0, -1],
      [36, 20, 0, 1],
    ])
      m.figure(x, y, 1, 'orange', true)
        .box(x + dx * 3 - 1, y + dy * 3 - 1, 3, 3, 3, 3, 'red')
        .line(x + dx * 5, y + dy * 5, 4, x + dx * 9, y + dy * 9, 2, 'coal', 2);
    for (let one = 0; one < 46; one++)
      m.set(
        8 + ((one * 29) % 50),
        26 + ((one * 17) % 34),
        1 + ((one * 7) % 3),
        ['orange', 'thatch', 'rust'][one % 3],
      );
    for (const [x, y] of [
      [54, 8],
      [6, 54],
      [56, 56],
    ])
      m.thornTree(x, y, 1, 15);
    return m;
  },
  slides() {
    const m = yard(2, 56, 'gray', 'pave');
    m.block(6, 6, 1, 52, 34, 34, 'bone', { pane: 2, gap: 6, floor: 12 }).box(
      7,
      7,
      35,
      50,
      32,
      1,
      'tar',
    );
    // The slide. It says what the speaker's saying.
    m.box(12, 40, 10, 40, 1, 24, 'coal')
      .box(14, 40, 12, 36, 1, 20, 'white')
      .box(17, 40, 27, 24, 1, 2, 'navy');
    for (const [z, w] of [
      [23, 20],
      [20, 26],
      [17, 17],
      [14, 22],
    ])
      m.box(17, 40, z, 1, 1, 1, 'red').box(19, 40, z, w, 1, 1, 'gray');
    for (let row = 0; row < 2; row++)
      for (let x = 10; x < 54; x += 6)
        m.box(x, 50 + row * 6, 1, 3, 3, 2, 'dark').figure(
          x,
          50 + row * 6,
          2,
          ['ghost', 'cloth', 'gray', 'soul'][(x + row) % 4],
        );
    m.figure(8, 44, 1, 'red', true).line(10, 44, 5, 15, 42, 12, 'wood');
    return m;
  },
  password() {
    const m = yard(2, 70, 'slab', 'white');
    m.block(8, 8, 1, 48, 40, 22, 'teal', { pane: 4, gap: 3, glass: '*cool' }).box(
      9,
      9,
      23,
      46,
      38,
      1,
      'tar',
    );
    m.box(18, 16, 24, 28, 14, 22, 'gold')
      .box(29, 29, 30, 6, 1, 6, 'coal')
      .box(31, 29, 27, 2, 1, 4, 'coal');
    for (let turn = 0; turn <= 30; turn++)
      m.box(
        Math.round(30 + Math.cos((turn / 30) * Math.PI) * 10),
        21,
        Math.round(46 + Math.sin((turn / 30) * Math.PI) * 13),
        4,
        4,
        3,
        'steel',
      );
    for (let x = 12; x < 52; x += 6) m.box(x, 48, 10, 3, 1, 3, 'white');
    for (let x = 10; x < 56; x += 8) m.figure(x, 55, 1, ['ghost', 'cloth', 'gray'][x % 3]);
    return m;
  },
  replyall() {
    const m = yard(3, 90, 'slab', 'pave');
    m.block(8, 8, 1, 80, 52, 36, 'navy', {
      glass: '*screen',
      pane: 6,
      gap: 2,
      tall: 5,
      trim: 'steel',
    }).box(9, 9, 37, 78, 50, 1, 'tar');
    const letter = (x, y, z, w, d, h) => {
      m.box(x, y, z, w, d, h, 'white');
      for (let along = 0; along < w; along++)
        m.set(
          x + along,
          y + d - 1,
          z + h - 1 - Math.floor((along < w / 2 ? along : w - 1 - along) * ((h * 1.2) / w)),
          'red',
        );
    };
    letter(24, 26, 40, 48, 5, 30);
    letter(10, 40, 38, 22, 4, 14);
    letter(64, 44, 38, 22, 4, 14);
    letter(36, 48, 38, 24, 4, 15);
    m.box(47, 28, 70, 2, 2, 12, 'steel').box(47, 28, 82, 2, 2, 2, '*sign');
    for (let y = 68; y < 92; y += 8)
      for (let x = 10; x < 88; x += 7)
        m.box(x, y, 1, 4, 3, 3, 'wood')
          .figure(x, y + 3, 1, ['ghost', 'cloth', 'gray', 'soul'][(x + y) % 4])
          .box(x + 1, y, 4, 2, 1, 2, '*screen');
    return m;
  },
  depot() {
    const m = yard(2, 34, 'soot', 'coal');
    m.block(4, 4, 1, 56, 24, 16, 'teal', { sill: 99 }).gable(3, 3, 17, 58, 26, 'steel', {
      along: 'x',
      steep: 0.4,
      wall: 'teal',
    });
    for (const x of [8, 26, 44])
      m.box(x, 27, 1, 12, 1, 11, 'soot').box(x, 27, 12, 12, 1, 1, 'yellow');
    const bus = (x, y) =>
      m
        .box(x, y, 2, 9, 22, 9, 'orange')
        .box(x, y, 7, 9, 22, 3, '*cool')
        .box(x, y, 10, 9, 22, 1, 'white')
        .box(x, y + 4, 1, 9, 3, 2, 'coal')
        .box(x, y + 16, 1, 9, 3, 2, 'coal')
        .box(x + 2, y + 21, 3, 5, 1, 2, '*lamp');
    bus(10, 34);
    bus(28, 38);
    bus(46, 34);
    return m;
  },
  station() {
    const m = new Model(1, 34).floor('slab', 'pave', 4);
    m.block(6, 6, 1, 20, 14, 11, 'brick', { pane: 3, gap: 3, floor: 20 })
      .hip(3, 3, 12, 26, 20, 'copper', 0.8)
      .box(14, 11, 20, 4, 4, 7, 'cream')
      .box(15, 14, 22, 2, 1, 3, 'white')
      .hip(13, 10, 27, 6, 6, 'ruby', 1.5);
    m.door(14, 19, 1, 4, 7)
      .box(2, 26, 1, 28, 5, 2, 'gray')
      .figure(8, 27, 3, 'navy', true)
      .figure(20, 28, 3, 'plum', true)
      .lamp(3, 24)
      .lamp(28, 24);
    return m;
  },
  mine() {
    const m = yard(3, 90, 'dirt', 'cinder');
    m.hip(6, 6, 1, 56, 50, 'rock', 0.9)
      .box(26, 48, 1, 16, 10, 14, 'soot')
      .box(24, 54, 1, 3, 4, 16, 'wood')
      .box(41, 54, 1, 3, 4, 16, 'wood')
      .box(24, 54, 16, 20, 4, 3, 'wood');
    m.line(66, 20, 1, 74, 28, 56, 'iron', 3)
      .line(88, 20, 1, 80, 28, 56, 'iron', 3)
      .line(66, 40, 1, 74, 32, 56, 'iron', 3)
      .line(88, 40, 1, 80, 32, 56, 'iron', 3)
      .box(73, 27, 56, 10, 8, 3, 'iron');
    for (let turn = 0; turn < 40; turn++)
      m.box(
        Math.round(77 + Math.cos(turn / 6.4) * 8),
        30,
        Math.round(64 + Math.sin(turn / 6.4) * 8),
        2,
        2,
        2,
        'rust',
      );
    m.hip(66, 60, 1, 24, 22, 'gold', 0.7);
    for (const [x, y] of [
      [10, 66],
      [20, 74],
      [30, 68],
      [42, 76],
      [52, 66],
      [14, 84],
      [38, 86],
    ])
      m.figure(x, y, 1, 'cloth')
        .line(x + 3, y, 1, x + 5, y, 7, 'wood')
        .box(x + 4, y, 1, 2, 1, 2, 'steel');
    m.box(48, 80, 2, 12, 8, 5, 'iron')
      .box(49, 81, 7, 10, 6, 2, 'gold')
      .box(28, 58, 1, 2, 34, 1, 'steel')
      .box(37, 58, 1, 2, 34, 1, 'steel');
    return m;
  },
  exchange() {
    const m = yard(3, 90, 'slab', 'white');
    m.box(6, 6, 1, 84, 74, 3, 'slab')
      .box(8, 8, 4, 80, 70, 3, 'white')
      .block(14, 12, 7, 68, 50, 34, 'bone', { pane: 3, gap: 5, tall: 8, floor: 16 });
    for (let x = 12; x < 84; x += 10)
      m.cylinder(x + 3, 68, 7, 3, 30, 'white').box(x, 65, 36, 7, 7, 3, 'white');
    m.box(8, 8, 39, 80, 68, 4, 'white').gable(8, 8, 43, 80, 68, 'copper', {
      along: 'y',
      wall: 'white',
      steep: 0.45,
    });
    // On the roof, a chart. It's the same chart in every city, and somebody turns it over now and then.
    m.box(24, 60, 60, 48, 2, 22, 'coal');
    for (const [x, h] of [
      [27, 4],
      [32, 6],
      [37, 5],
      [42, 9],
      [47, 12],
      [52, 17],
      [57, 18],
      [62, 7],
      [67, 2],
    ])
      m.box(x, 62, 61, 3, 1, h, h > 7 ? '*screen' : '*sign');
    m.figure(20, 86, 1, 'navy', true)
      .figure(44, 88, 1, 'coal', true)
      .figure(66, 86, 1, 'wine', true);
    return m;
  },
  house() {
    const m = yard(2, 70, 'lawn', 'moss');
    m.block(10, 12, 1, 44, 30, 22, 'cream', { pane: 4, gap: 3, trim: 'white' })
      .hip(8, 10, 23, 48, 34, 'shingle', 1.1)
      .box(27, 38, 1, 10, 6, 26, 'cream')
      .hip(25, 36, 27, 14, 10, 'ruby', 2);
    for (const x of [14, 22, 40, 48]) m.box(x, 45, 1, 2, 2, 12, 'white');
    m.box(10, 43, 13, 44, 6, 2, 'white')
      .box(28, 50, 0, 8, 14, 1, 'sand')
      .door(29, 43, 1, 6, 9, 'red')
      .chimney(14, 18, 30, 16)
      .chimney(46, 18, 30, 16)
      .rim(0, 0, 1, 64, 64, 4, 'hedge')
      .box(28, 63, 1, 8, 1, 4, null);
    m.thornTree(6, 54, 1, 15)
      .thornTree(56, 54, 1, 15)
      .box(58, 8, 1, 1, 1, 30, 'white')
      .box(50, 8, 24, 8, 1, 6, 'red');
    return m;
  },
  statue() {
    const m = new Model(1, 70).floor('slab', 'white', 4);
    m.box(6, 6, 1, 20, 20, 4, 'slab')
      .box(9, 9, 5, 14, 14, 14, 'white')
      .box(10, 23, 10, 12, 1, 5, 'gold');
    // You. It's a good likeness, from this distance.
    m.box(13, 14, 19, 3, 4, 12, 'brass')
      .box(18, 14, 19, 3, 4, 12, 'brass')
      .box(12, 13, 31, 10, 6, 13, 'brass')
      .box(9, 14, 32, 3, 4, 11, 'brass')
      .line(22, 15, 42, 28, 15, 52, 'brass', 3)
      .box(14, 13, 44, 6, 6, 7, 'brass')
      .line(13, 15, 50, 10, 15, 56, 'gold', 2)
      .line(20, 15, 50, 23, 15, 56, 'gold', 2);
    return m;
  },
  hall() {
    const m = yard(3, 120, 'slab', 'white');
    m.box(6, 8, 1, 84, 60, 4, 'slab')
      .block(10, 12, 5, 76, 50, 30, 'white', { pane: 4, gap: 4, tall: 8, floor: 14, trim: 'slab' })
      .box(11, 13, 35, 74, 48, 1, 'slab');
    for (let x = 26; x < 70; x += 8) m.cylinder(x + 2, 68, 5, 3, 28, 'white');
    m.box(24, 60, 33, 48, 12, 3, 'white')
      .gable(24, 60, 36, 48, 13, 'white', { along: 'y', steep: 0.35 })
      .box(28, 72, 1, 40, 12, 2, 'slab')
      .box(32, 72, 3, 32, 6, 2, 'slab');
    m.cylinder(48, 36, 36, 20, 12, 'white')
      .dome(48, 36, 48, 18, 'copper', 1.1)
      .cylinder(48, 36, 67, 5, 7, 'white')
      .dome(48, 36, 74, 5, 'gold')
      .line(46, 36, 79, 41, 36, 90, 'gold', 2)
      .line(49, 36, 79, 54, 36, 90, 'gold', 2);
    for (const [x, y] of [
      [8, 80],
      [84, 80],
      [18, 88],
      [76, 88],
    ])
      m.thornTree(x, y, 1, 14);
    return m;
  },
  tower() {
    // The Tower of Hold: a corkscrew, with one line of people going up it, forever.
    const m = yard(4, 190, 'basalt', 'cinder');
    m.cylinder(64, 64, 1, 56, 8, 'rock', 50);
    for (let z = 9; z < 160; z++) {
      const r = 40 - (z - 9) * 0.17;
      for (let y = 20; y < 108; y++)
        for (let x = 20; x < 108; x++) {
          const far = Math.hypot(x - 63.5, y - 63.5);
          if (far > r) continue;
          const around = (Math.atan2(y - 63.5, x - 63.5) / (Math.PI * 2) + 1) % 1;
          const ramp = (z / 24 - around + 10) % 1;
          if (far > r - 7 && ramp > 0.62) continue;
          m.set(
            x,
            y,
            z,
            far > r - 7
              ? ramp > 0.56
                ? 'slab'
                : 'plum'
              : ramp > 0.72 && ramp < 0.9 && Math.floor(around * 48) % 4 < 1
                ? '*glass'
                : 'wine',
          );
        }
    }
    for (let one = 0; one < 86; one++) {
      const z = 14 + one * 1.66;
      const around = (z / 24 - 0.56) % 1;
      const r = 37 - (z - 9) * 0.17;
      m.figure(
        64 + Math.cos(around * Math.PI * 2) * r,
        64 + Math.sin(around * Math.PI * 2) * r,
        Math.floor(z) + 1,
        ['cloth', 'ghost', 'soul', 'gray'][one % 4],
      );
    }
    m.box(60, 60, 160, 8, 8, 12, 'bone')
      .box(61, 61, 172, 6, 6, 5, '*flame')
      .smoke.push([64, 64, 177]);
    return m;
  },
};
