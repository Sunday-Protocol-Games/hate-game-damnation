// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Little models, built out of cubes, and the machine that photographs them.
//
// A tile is 32 cubes wide. A model is only described once, in src/draw/models/, and it can then be drawn from all four
// sides, with the lights on or off. Each cube comes to two pixels across: that's what makes it pixel art, and it's
// also why the lines are so straight.

import { EMPTY, LIT, NUMBERS, UNLIT } from './palette.js';
import { scatter } from '../city/dice.js';

export const UNITS = 32;

export class Model {
  /** `wide` tiles on a side (or cubes, if it's more than 6), and `high` cubes. */
  constructor(wide, high) {
    this.n = wide > 6 ? wide : wide * UNITS;
    this.high = high;
    this.cubes = new Uint8Array(this.n * this.n * high);
    this.smoke = []; // where it comes out: [x, y, z]
  }

  set(x, y, z, color) {
    x |= 0;
    y |= 0;
    z |= 0;
    if (x < 0 || y < 0 || z < 0 || x >= this.n || y >= this.n || z >= this.high) return;
    this.cubes[(z * this.n + y) * this.n + x] = color ? NUMBERS[color] : 0;
  }

  get(x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= this.n || y >= this.n || z >= this.high) return 0;
    return this.cubes[(z * this.n + y) * this.n + x];
  }

  box(x, y, z, w, d, h, color) {
    for (let up = z; up < z + h; up++)
      for (let down = y; down < y + d; down++)
        for (let over = x; over < x + w; over++) this.set(over, down, up, color);
    return this;
  }

  floor(color, other = null, step = 4) {
    for (let y = 0; y < this.n; y++)
      for (let x = 0; x < this.n; x++)
        this.set(
          x,
          y,
          0,
          other && (Math.floor(x / step) + Math.floor(y / step)) % 2 ? other : color,
        );
    return this;
  }

  /** A block with windows on all four sides. */
  block(
    x,
    y,
    z,
    w,
    d,
    h,
    wall,
    {
      glass = '*glass',
      floor = 8,
      pane = 3,
      gap = 3,
      sill = 3,
      tall = 4,
      trim = null,
      dark = 0,
      salt = 1,
    } = {},
  ) {
    this.box(x, y, z, w, d, h, wall);
    const paint = (px, py, along, wide) => {
      const start = Math.floor((wide % (pane + gap)) / 2 + gap / 2);
      const where = along - start;
      if (where < 0 || along >= wide - 1 || where % (pane + gap) >= pane) return;
      for (let up = sill; up + tall <= h; up += floor) {
        const isDark = scatter(Math.floor(where / (pane + gap)) + px * 0, up, salt) < dark;
        for (let one = 0; one < tall; one++)
          this.set(px, py, z + up + one, isDark ? 'navy' : glass);
      }
    };
    for (let along = 0; along < w; along++) {
      paint(x + along, y, along, w);
      paint(x + along, y + d - 1, along, w);
    }
    for (let along = 0; along < d; along++) {
      paint(x, y + along, along, d);
      paint(x + w - 1, y + along, along, d);
    }
    if (trim) this.rim(x, y, z + h, w, d, 1, trim);
    return this;
  }

  /** Only the outside of a box: a fence, a parapet, a row of battlements. */
  rim(x, y, z, w, d, h, color, every = 1) {
    for (let up = z; up < z + h; up++) {
      for (let over = 0; over < w; over++)
        if (over % every === 0) {
          this.set(x + over, y, up, color);
          this.set(x + over, y + d - 1, up, color);
        }
      for (let down = 0; down < d; down++)
        if (down % every === 0) {
          this.set(x, y + down, up, color);
          this.set(x + w - 1, y + down, up, color);
        }
    }
    return this;
  }

  door(x, y, z, w, h, color = 'dark') {
    return this.box(x, y, z, w, 1, h, color);
  }

  /** A roof with a ridge, along x or along y. */
  gable(x, y, z, w, d, color, { along = 'x', steep = 1, wall = null } = {}) {
    const half = (along === 'x' ? d : w) / 2;
    for (let up = 0; up < half * steep; up++) {
      const inset = Math.floor(up / steep);
      if (along === 'x') this.box(x, y + inset, z + up, w, d - inset * 2, 1, color);
      else this.box(x + inset, y, z + up, w - inset * 2, d, 1, color);
      if (!wall) continue;
      if (along === 'x' && d - inset * 2 > 2) {
        this.box(x + 1, y + inset + 1, z + up, 1, d - inset * 2 - 2, 1, wall).box(
          x + w - 2,
          y + inset + 1,
          z + up,
          1,
          d - inset * 2 - 2,
          1,
          wall,
        );
        this.box(x, y + inset + 1, z + up, 1, d - inset * 2 - 2, 1, null).box(
          x + w - 1,
          y + inset + 1,
          z + up,
          1,
          d - inset * 2 - 2,
          1,
          null,
        );
      } else if (w - inset * 2 > 2) {
        this.box(x + inset + 1, y + 1, z + up, w - inset * 2 - 2, 1, 1, wall).box(
          x + inset + 1,
          y + d - 2,
          z + up,
          w - inset * 2 - 2,
          1,
          1,
          wall,
        );
        this.box(x + inset + 1, y, z + up, w - inset * 2 - 2, 1, 1, null).box(
          x + inset + 1,
          y + d - 1,
          z + up,
          w - inset * 2 - 2,
          1,
          1,
          null,
        );
      }
    }
    return this;
  }

  /** A roof that slopes on all four sides. */
  hip(x, y, z, w, d, color, steep = 1, most = 99) {
    for (let up = 0; up < Math.min(most, (Math.min(w, d) / 2) * steep); up++) {
      const inset = Math.floor(up / steep);
      this.box(x + inset, y + inset, z + up, w - inset * 2, d - inset * 2, 1, color);
    }
    return this;
  }

  cylinder(cx, cy, z, r, h, color, top = r) {
    for (let up = 0; up < h; up++) {
      const wide = r + ((top - r) * up) / Math.max(1, h - 1);
      for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++)
        for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++)
          if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= wide) this.set(x, y, z + up, color);
    }
    return this;
  }

  dome(cx, cy, z, r, color, squash = 1) {
    for (let up = 0; up < r * squash; up++) {
      const wide = Math.sqrt(r * r - (up / squash) ** 2);
      this.cylinder(cx, cy, z + up, wide, 1, color);
    }
    return this;
  }

  ball(cx, cy, cz, r, color) {
    for (let z = Math.floor(cz - r); z <= cz + r; z++)
      for (let y = Math.floor(cy - r); y <= cy + r; y++)
        for (let x = Math.floor(cx - r); x <= cx + r; x++)
          if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy, z + 0.5 - cz) <= r) this.set(x, y, z, color);
    return this;
  }

  line(x0, y0, z0, x1, y1, z1, color, thick = 1) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1));
    for (let step = 0; step <= steps; step++) {
      const part = step / steps;
      this.box(
        Math.round(x0 + (x1 - x0) * part),
        Math.round(y0 + (y1 - y0) * part),
        Math.round(z0 + (z1 - z0) * part),
        thick,
        thick,
        thick,
        color,
      );
    }
    return this;
  }

  chimney(x, y, z, h, color = 'brick', wide = 3) {
    this.box(x, y, z, wide, wide, h, color).box(x, y, z + h - 1, wide, wide, 1, 'soot');
    this.smoke.push([x + wide / 2, y + wide / 2, z + h]);
    return this;
  }

  thornTree(cx, cy, z = 1, tall = 10) {
    this.box(cx, cy, z, 2, 2, tall * 0.5, 'dark');
    this.ball(cx + 1, cy + 1, z + tall * 0.68, tall * 0.34, 'bramble').ball(
      cx,
      cy + 2,
      z + tall * 0.5,
      tall * 0.22,
      'thorn',
    );
    return this;
  }

  /** Somebody on the staff, or one of the damned. */
  figure(x, y, z, color, isStaff = false) {
    this.box(x, y, z, 2, 2, 4, color).box(x, y, z + 4, 2, 2, 2, isStaff ? 'skin' : 'soul');
    if (isStaff) this.set(x, y, z + 6, 'bone');
    return this;
  }

  lamp(x, y, z = 1, h = 8) {
    this.box(x, y, z, 1, 1, h, 'coal').box(x, y, z + h, 1, 1, 2, '*lamp');
    return this;
  }
}

/** Where a spot in the view, seen from the side `turn`, is in the model (or the city). */
export function unturn(x, y, n, turn) {
  if (turn === 1) return [y, n - 1 - x];
  if (turn === 2) return [n - 1 - x, n - 1 - y];
  if (turn === 3) return [n - 1 - y, x];
  return [x, y];
}

export function turned(x, y, n, turn) {
  if (turn === 1) return [n - 1 - y, x];
  if (turn === 2) return [n - 1 - x, n - 1 - y];
  if (turn === 3) return [y, n - 1 - x];
  return [x, y];
}

/**
 * A photograph: { width, height, data } in red, green, blue and how solid. The front corner of the model's floor is in
 * the middle at the very bottom.
 */
export function photograph(model, turn = 0, light = 'lit') {
  const { n, high, cubes } = model;
  const width = n * 2;
  const height = n + high + 1;
  const data = new Uint8ClampedArray(width * height * 4);
  const table = { lit: LIT, unlit: UNLIT, empty: EMPTY }[light];
  // The model, turned: it's quicker to turn it once than to ask for every cube.
  const seen = new Uint8Array(cubes.length);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [mx, my] = unturn(x, y, n, turn);
      for (let z = 0; z < high; z++) seen[(z * n + y) * n + x] = cubes[(z * n + my) * n + mx];
    }
  const has = (x, y, z) =>
    x >= 0 && y >= 0 && x < n && y < n && z < high && seen[(z * n + y) * n + x];
  const dot = (px, py, color, grain) => {
    const start = (py * width + px) * 4;
    data[start] = color[0] + grain;
    data[start + 1] = color[1] + grain;
    data[start + 2] = color[2] + grain;
    data[start + 3] = 255;
  };
  // From the back to the front, and from the bottom to the top, so what's nearer covers what's farther.
  for (let far = 0; far <= 2 * n - 2; far++)
    for (let x = Math.max(0, far - n + 1); x <= Math.min(n - 1, far); x++) {
      const y = far - x;
      const px = x - y + n - 1;
      const ground = high + (far >> 1);
      for (let z = 0; z < high; z++) {
        const color = seen[(z * n + y) * n + x];
        if (!color) continue;
        const isTop = !has(x, y, z + 1);
        const isLeft = !has(x, y + 1, z);
        const isRight = !has(x + 1, y, z);
        if (!isTop && !isLeft && !isRight) continue;
        const lights = table[color];
        const grain = (scatter(x, y, z) - 0.5) * 9;
        const py = ground - z;
        if (isLeft) dot(px, py, lights[1], grain);
        else if (isRight) dot(px, py, lights[2], grain);
        if (isRight) dot(px + 1, py, lights[2], grain);
        else if (isLeft) dot(px + 1, py, lights[1], grain);
        if (!isTop) continue;
        let light = lights[isLeft || isRight ? 3 : 0];
        for (let step = 1; step < 20; step++)
          if (has(x - step, y, z + step)) {
            light = lights[4];
            break;
          }
        dot(px, py - 1, light, grain);
        dot(px + 1, py - 1, light, grain);
      }
    }
  return { width, height, data };
}
