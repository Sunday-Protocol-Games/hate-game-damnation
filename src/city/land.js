// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The land, and everything that's lying on it. Each layer is one long list with a number for every tile, because the
// simulation goes over all of them many times a second. Tile x, y is number y * SIZE + x.

export const SIZE = 128;
export const COUNT = SIZE * SIZE;
export const CORNERS = SIZE + 1;
export const HIGHEST = 14;
/** Lava lies flat at this height, and the land never goes below it. */
export const SHORE = 2;

export const ZONES = { none: 0, quarters: 1, trade: 2, torment: 3 };
export const DENSE = 4; // added to a zone

export const at = (x, y) => y * SIZE + x;
export const isOnMap = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;

export const LAYERS = {
  lava: Uint8Array,
  tree: Uint8Array,
  road: Uint8Array,
  rail: Uint8Array,
  wire: Uint8Array,
  pipe: Uint8Array,
  zone: Uint8Array,
  building: Uint16Array, // which building stands here: 0 is none
  rubble: Uint8Array,
  frost: Uint8Array, // how much longer it's frozen, in days
};

export class Land {
  constructor() {
    this.heights = new Uint8Array(CORNERS * CORNERS).fill(SHORE + 1);
    for (const [name, Kind] of Object.entries(LAYERS)) this[name] = new Kind(COUNT);
  }

  corner(x, y) {
    return this.heights[y * CORNERS + x];
  }

  /** The heights of a tile's corners: north-west, north-east, south-east, south-west. */
  corners(x, y) {
    const first = y * CORNERS + x;
    const { heights } = this;
    return [
      heights[first],
      heights[first + 1],
      heights[first + CORNERS + 1],
      heights[first + CORNERS],
    ];
  }

  top(x, y) {
    return Math.max(...this.corners(x, y));
  }

  isFlat(x, y) {
    const [one, two, three, four] = this.corners(x, y);
    return one === two && two === three && three === four;
  }

  /** How far the highest corner of a square of tiles is above the lowest. */
  range(x, y, size = 1) {
    let low = 99;
    let high = 0;
    for (let down = y; down <= y + size; down++)
      for (let over = x; over <= x + size; over++) {
        const height = this.corner(over, down);
        low = Math.min(low, height);
        high = Math.max(high, height);
      }
    return high - low;
  }

  /**
   * Puts one corner at a height. Two neighboring corners are never more than one step apart, so the land around it
   * comes along, as far as it has to. Gives the numbers of the corners that moved.
   */
  setCorner(x, y, height) {
    const wanted = Math.max(SHORE, Math.min(HIGHEST, height));
    const moved = [];
    const waiting = [[x, y, wanted]];
    while (waiting.length) {
      const [cx, cy, goal] = waiting.pop();
      if (cx < 0 || cy < 0 || cx >= CORNERS || cy >= CORNERS) continue;
      const number = cy * CORNERS + cx;
      if (this.heights[number] === goal) continue;
      this.heights[number] = goal;
      moved.push(number);
      for (const [dx, dy] of AROUND) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= CORNERS || ny >= CORNERS) continue;
        const other = this.corner(nx, ny);
        if (other > goal + 1) waiting.push([nx, ny, goal + 1]);
        else if (other < goal - 1) waiting.push([nx, ny, goal - 1]);
      }
    }
    return moved;
  }
}

export const AROUND = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/** What's next to a tile, on the map. */
export function* neighbors(x, y) {
  for (const [dx, dy] of AROUND) if (isOnMap(x + dx, y + dy)) yield [x + dx, y + dy];
}
