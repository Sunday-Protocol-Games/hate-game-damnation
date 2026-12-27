// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Makes a piece of Hell to build on, from a seed: hills, a lake or a river of lava, and woods.

import { CORNERS, COUNT, HIGHEST, Land, SHORE, SIZE, at } from './land.js';
import { Dice, scatter } from './dice.js';

/** Hills upon hills: each layer of them is twice as fine as the last, and half as high. */
function noise(x, y, seed, wide) {
  let sum = 0;
  let loud = 1;
  let all = 0;
  for (let layer = 0; layer < 4; layer++) {
    const [ix, iy] = [Math.floor(x / wide), Math.floor(y / wide)];
    const [fx, fy] = [smooth(x / wide - ix), smooth(y / wide - iy)];
    const corner = (dx, dy) => scatter(ix + dx, iy + dy, seed + layer * 7);
    const top = corner(0, 0) * (1 - fx) + corner(1, 0) * fx;
    const bottom = corner(0, 1) * (1 - fx) + corner(1, 1) * fx;
    sum += (top * (1 - fy) + bottom * fy) * loud;
    all += loud;
    loud /= 2;
    wide /= 2;
  }
  return sum / all;
}

const smooth = (part) => part * part * (3 - 2 * part);

/** `hills`, `lava` and `woods` go from 0, for none, to 1, for a great deal. */
export function makeLand({
  seed = 1,
  hills = 0.4,
  lava = 0.35,
  woods = 0.4,
  shape = 'lakes',
} = {}) {
  const land = new Land();
  const dice = new Dice(seed);
  const salt = dice.below(100000);
  const bend = dice.roll() * 6;
  const depth = new Float32Array(CORNERS * CORNERS);
  for (let y = 0; y < CORNERS; y++)
    for (let x = 0; x < CORNERS; x++) {
      let high = (noise(x, y, salt, 34) - 0.5) * 2;
      let low = -1;
      if (shape === 'river') {
        const middle = SIZE / 2 + Math.sin(y / 17 + bend) * 15 + Math.sin(y / 7 + bend) * 3;
        low = 1 - Math.abs(x - middle) / (2 + lava * 11);
      } else if (shape === 'coast') {
        const edge = SIZE * (1 - lava * 0.62) + Math.sin(x / 13 + bend) * 6 + Math.sin(x / 5) * 1.6;
        low = (y - edge) / 6;
      } else if (shape === 'lakes') low = (lava * 1.05 - 0.55 - high) * 2;
      depth[y * CORNERS + x] = low;
      // Near the lava the land comes down to meet it.
      const shore = Math.max(0, Math.min(1, -low * 1.4));
      high = SHORE + 1 + Math.max(0, high * 0.9 + 0.35) * hills * 13 * shore;
      land.heights[y * CORNERS + x] = Math.max(
        SHORE,
        Math.min(HIGHEST, Math.round(low > 0 ? SHORE : high)),
      );
    }
  settle(land);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const isLow = land.corners(x, y).every((height) => height === SHORE);
      const deep = depth[y * CORNERS + x] + depth[(y + 1) * CORNERS + x + 1];
      if (isLow && deep > 0) land.lava[at(x, y)] = 1;
      else if (noise(x, y, salt + 50, 14) + scatter(x, y, salt) * 0.3 > 1.06 - woods * 0.5)
        land.tree[at(x, y)] = 1 + dice.below(3);
    }
  return land;
}

/** Brings every corner to within a step of its neighbors, going down the map and back up it. */
function settle({ heights }) {
  const ease = (number, other) => {
    if (heights[number] > heights[other] + 1) heights[number] = heights[other] + 1;
  };
  for (let number = 0; number < heights.length; number++) {
    if (number % CORNERS) ease(number, number - 1);
    if (number >= CORNERS) ease(number, number - CORNERS);
  }
  for (let number = heights.length - 1; number >= 0; number--) {
    if (number % CORNERS < CORNERS - 1) ease(number, number + 1);
    if (number < heights.length - CORNERS) ease(number, number + CORNERS);
  }
}

export const howMuchLava = (land) => land.lava.reduce((sum, one) => sum + one, 0) / COUNT;
