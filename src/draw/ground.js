// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The ground, one tile at a time. A tile is a picture that's been laid over four corners, so the same road can go up a
// hill, down it, or across the corner of one. Each picture is worked out once, and kept.

import { COLORS, rgb, shade } from './palette.js';
import { scatter } from '../city/dice.js';

export const TILE = 64; // pixels across, and half of that from back to front
export const STEP = 16; // pixels up, for one step of height
const HALF = TILE / 2;
const QUARTER = TILE / 4;

const named = Object.fromEntries(Object.entries(COLORS).map(([name, hex]) => [name, rgb(hex)]));
const mix = (one, other, part) => one.map((value, index) => value + (other[index] - value) * part);
const HOT = [
  [120, 24, 26],
  [176, 40, 24],
  [214, 72, 24],
  [238, 104, 26],
  [255, 176, 48],
  [255, 222, 120],
];

/** What's joined on: 1 to the back right, 2 to the front right, 4 to the front left, 8 to the back left. */
const inRoad = (u, v, mask, half) => {
  const [x, y] = [Math.abs(u - 0.5), Math.abs(v - 0.5)];
  if (x < half && y < half) return true;
  return (
    (x < half && ((v < 0.5 && mask & 1) || (v > 0.5 && mask & 4))) ||
    (y < half && ((u > 0.5 && mask & 2) || (u < 0.5 && mask & 8)))
  );
};

/** One pattern goes over four tiles by four, so nobody sees it begin again. `look` is which of the sixteen this is. */
function lavaAt(u, v, frame, look) {
  const t = (frame / 8) * Math.PI * 2;
  const [x, y] = [((u + (look % 4)) / 4) * Math.PI * 2, ((v + (look >> 2)) / 4) * Math.PI * 2];
  const wave =
    Math.sin(x * 2 + Math.sin(y * 3 + t) * 1.4) +
    Math.sin(y * 3 - t + Math.sin(x * 2) * 1.8) * 0.8 +
    Math.sin(x * 5 + y * 4 + Math.sin(y * 2) * 2 + t) * 0.45;
  return HOT[wave > 1.75 ? 4 : wave > 0.75 ? 3 : wave > -1.1 ? 2 : wave > -1.8 ? 1 : 0];
}

const ZONES = {
  1: [[88, 178, 168], 'home'],
  2: [[235, 190, 84], 'coin'],
  3: [[226, 98, 150], 'horns'],
};
const GLYPHS = {
  home: [
    '...XX...',
    '..XXXX..',
    '.XXXXXX.',
    'XXXXXXXX',
    '.XX..XX.',
    '.XX..XX.',
    '.XXXXXX.',
    '........',
  ],
  coin: [
    '..XXXX..',
    '.X....X.',
    'X..XX..X',
    'X.X....X',
    'X.X....X',
    'X..XX..X',
    '.X....X.',
    '..XXXX..',
  ],
  horns: [
    'X......X',
    'X......X',
    'XX....XX',
    '.XXXXXX.',
    '.X.XX.X.',
    '.XXXXXX.',
    '..XXXX..',
    '...XX...',
  ],
};

/** The color of one spot on a tile: u and v go from 0 to 1, along its two back edges. */
function paint(kind, u, v, { mask, look, frame, value }) {
  const [px, py] = [Math.floor(u * 32), Math.floor(v * 32)];
  const grain = scatter(px + look * 37, py + look * 11, 3);
  const patch = scatter((px >> 2) + look * 5, (py >> 2) + look * 9, 8);
  const land = () => {
    let color = named.ash;
    if (patch > 0.7) color = mix(color, named.sand, 0.16);
    else if (patch < 0.22) color = mix(color, named.cinder, 0.28);
    if (grain > 0.975) return mix(color, named.bone, 0.35);
    if (grain < 0.05) return mix(color, named.cinder, 0.6);
    return color;
  };
  switch (kind) {
    case 'land':
      // Three sorts of it: ash, scorched grass, and cinders.
      if (value === 1)
        return mix(land(), patch > 0.45 ? named.olive : named.moss, grain > 0.35 ? 0.42 : 0.2);
      if (value === 2) return mix(land(), named.basalt, 0.42);
      return land();
    case 'lava': {
      // It cools where it meets the shore.
      const edge = Math.min(
        mask & 1 ? v : 1,
        mask & 2 ? 1 - u : 1,
        mask & 4 ? 1 - v : 1,
        mask & 8 ? u : 1,
      );
      if (edge < 0.06 + grain * 0.07) return mix(named.soot, HOT[0], grain * 0.6);
      return lavaAt(u, v, frame, look);
    }
    case 'zone': {
      const [color, glyph] = ZONES[value % 4];
      const isDense = value > 4;
      const edge = Math.min(u, v, 1 - u, 1 - v);
      if (edge < 0.05) return mix(named.ash, color, 0.95);
      if (isDense && edge > 0.1 && edge < 0.15) return mix(named.ash, color, 0.95);
      // The mark stands upright on the screen, whichever way the ground goes.
      const [sx, sy] = [Math.floor((u - v) * 13 + 4), Math.floor((u + v - 1) * 7.5 + 4)];
      if (GLYPHS[glyph][sy]?.[sx] === 'X') return mix(named.ash, color, 1);
      return mix(land(), color, (px + py) % 2 ? 0.26 : 0.4);
    }
    case 'road':
    case 'bridge': {
      if (!inRoad(u, v, mask, 0.36)) return kind === 'bridge' ? lavaAt(u, v, frame, look) : land();
      if (!inRoad(u, v, mask, 0.29))
        return kind === 'bridge' ? named.steel : mix(named.slab, named.pave, grain);
      const count = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + (mask >> 3);
      const [x, y] = [Math.abs(u - 0.5), Math.abs(v - 0.5)];
      const isAcross = mask === 10 || mask === 2 || mask === 8;
      const isDown = mask === 5 || mask === 1 || mask === 4;
      if (isAcross && y < 0.022 && px % 8 < 4) return named.mustard;
      if (isDown && x < 0.022 && py % 8 < 4) return named.mustard;
      if (
        count > 2 &&
        ((x > 0.31 && x < 0.38 && y < 0.27 && py % 4 < 2 && (u > 0.5 ? mask & 2 : mask & 8)) ||
          (y > 0.31 && y < 0.38 && x < 0.27 && px % 4 < 2 && (v > 0.5 ? mask & 4 : mask & 1)))
      )
        return named.bone;
      return mix(named.tar, named.coal, grain * 0.4);
    }
    case 'rail':
    case 'trestle':
    case 'crossing': {
      const base =
        kind === 'trestle'
          ? lavaAt(u, v, frame, look)
          : kind === 'crossing'
            ? mix(named.tar, named.coal, grain * 0.4)
            : land();
      const [x, y] = [Math.abs(u - 0.5), Math.abs(v - 0.5)];
      const goesDown = mask & 5 || !mask;
      const goesAcross = mask & 10;
      const down =
        goesDown && ((v < 0.5 && mask & 1) || (v >= 0.5 && mask & 4) || y < 0.14 || !mask);
      const across = goesAcross && ((u > 0.5 && mask & 2) || (u <= 0.5 && mask & 8) || x < 0.14);
      if (down && Math.abs(x - 0.12) < 0.024) return named.steel;
      if (across && Math.abs(y - 0.12) < 0.024) return named.steel;
      if (down && x < 0.2 && py % 5 < 2) return named.dark;
      if (across && y < 0.2 && px % 5 < 2) return named.dark;
      if ((down && x < 0.25) || (across && y < 0.25))
        return kind === 'rail'
          ? mix(named.pave, named.cinder, grain)
          : kind === 'trestle'
            ? named.dark
            : base;
      return base;
    }
    case 'under': {
      let color = patch > 0.6 ? [58, 40, 58] : [50, 34, 52];
      if (grain > 0.96) color = [84, 62, 78];
      if (value & 4) color = mix(color, [120, 90, 150], 0.35); // something's standing here
      if (value & 16)
        color = mix(color, named.brass, (px + py) % 4 < 2 ? 0.75 : 0.55); // it makes the coffee
      else if (value & 8) color = mix(color, [150, 84, 40], 0.42); // the coffee gets this far
      if (value & 1) {
        if (inRoad(u, v, mask, 0.09)) return value & 2 ? named.brass : named.iron;
        if (inRoad(u, v, mask, 0.14)) return named.coal;
      }
      return Math.min(u, v) < 0.03 ? mix(color, [0, 0, 0], 0.25) : color;
    }
    case 'data': {
      const color = SCALES[value >> 5][value & 31];
      const edge = Math.min(u, v);
      return edge < 0.035 ? mix(color, [20, 10, 24], 0.35) : color;
    }
    default:
      return named.rock;
  }
}

/** For the maps: 32 steps each. They're told apart by how light they are, and not only by their color. */
const ramp = (...stops) =>
  Array.from({ length: 32 }, (_, step) => {
    const spot = (step / 31) * (stops.length - 1);
    const start = Math.min(stops.length - 2, Math.floor(spot));
    return mix(rgb(stops[start]), rgb(stops[start + 1]), spot - start);
  });
export const SCALES = [
  ramp('#2a1f45', '#5b3a86', '#a8518f', '#ea7f6b', '#fbd27a'), // how much
  ramp('#f6e3b0', '#8f7f86', '#3f3350', '#8d3b7c', '#ff5fa2'), // from nice, through nothing, to grim
  ramp('#4a3540', '#4a3540', '#6b5661', '#7f6a75', '#9b8892'), // land, by height
];

const kept = new Map();
export const howManyKept = () => kept.size;

/**
 * The picture of a tile. `corners` are how high its corners are, back, right, front and left as they're seen, above
 * the lowest of them. It comes back as { image, x, y }: where to put it, from the back corner at the lowest height.
 */
export function tilePicture(kind, corners, { mask = 0, look = 0, frame = 0, value = 0 } = {}) {
  const shape = corners[0] + corners[1] * 3 + corners[2] * 9 + corners[3] * 27;
  const key = `${kind}${(((shape * 16 + mask) * 16 + look) * 8 + frame) * 128 + value}`;
  let made = kept.get(key);
  if (!made) kept.set(key, (made = makeTile(kind, corners, { mask, look, frame, value })));
  return made;
}

function makeTile(kind, corners, options) {
  const most = Math.max(...corners);
  const width = TILE + 2;
  const height = HALF + most * STEP + 2;
  const data = new Uint8ClampedArray(width * height * 4);
  const top = most * STEP;
  // Back, right, front, left: [x, y on the picture, u, v].
  const points = [
    [HALF, 0, 0, 0],
    [TILE, QUARTER, 1, 0],
    [HALF, HALF, 1, 1],
    [0, QUARTER, 0, 1],
  ].map(([x, y, u, v], index) => [x + 1, y + 1 + top - corners[index] * STEP, u, v]);
  // The fold goes between the two corners that are nearest to level.
  const isAcross = Math.abs(corners[1] - corners[3]) <= Math.abs(corners[0] - corners[2]);
  const faces = isAcross
    ? [
        [0, 1, 3],
        [1, 2, 3],
      ]
    : [
        [0, 1, 2],
        [0, 2, 3],
      ];
  for (const face of faces) {
    const [a, b, c] = face.map((index) => points[index]);
    const [ha, hb, hc] = face.map((index) => corners[index]);
    // How steep it is along u and along v, from the three corners.
    const flat = (b[2] - a[2]) * (c[3] - a[3]) - (c[2] - a[2]) * (b[3] - a[3]);
    const alongU = ((hb - ha) * (c[3] - a[3]) - (hc - ha) * (b[3] - a[3])) / flat;
    const alongV = ((b[2] - a[2]) * (hc - ha) - (c[2] - a[2]) * (hb - ha)) / flat;
    const light =
      kind === 'data' || kind === 'lava'
        ? 1 + alongU * 0.06 - alongV * 0.03
        : 1 + alongU * 0.11 - alongV * 0.08;
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (!area) continue;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const [dx, dy] = [x + 0.5 - a[0], y + 0.5 - a[1]];
        const second = (dx * (c[1] - a[1]) - (c[0] - a[0]) * dy) / area;
        const third = ((b[0] - a[0]) * dy - dx * (b[1] - a[1])) / area;
        const slack = -0.022;
        if (second < slack || third < slack || second + third > 1 - slack) continue;
        const u = a[2] + (b[2] - a[2]) * second + (c[2] - a[2]) * third;
        const v = a[3] + (b[3] - a[3]) * second + (c[3] - a[3]) * third;
        const color = shade(
          paint(kind, Math.min(0.999, Math.max(0, u)), Math.min(0.999, Math.max(0, v)), options),
          light,
        );
        const start = (y * width + x) * 4;
        data[start] = color[0];
        data[start + 1] = color[1];
        data[start + 2] = color[2];
        data[start + 3] = 255;
      }
  }
  return { image: pictureOf(width, height, data), x: -HALF - 1, y: -top - 1 };
}

export function pictureOf(width, height, data) {
  const canvas = new OffscreenCanvas(width, height);
  canvas.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
  return canvas;
}
