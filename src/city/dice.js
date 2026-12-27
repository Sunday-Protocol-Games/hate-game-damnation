// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Numbers that never repeat in a way that anybody could notice, and that are always the same from the same seed. So a
// city can be saved and gone on with, and a test always plays the same city.

export class Dice {
  constructor(seed = 1) {
    this.seed = seed >>> 0 || 1;
  }

  /** From 0 up to, but never, 1. */
  roll() {
    this.seed = (this.seed + 0x6d2b79f5) >>> 0;
    let mixed = this.seed;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  }

  /** A whole number from 0 up to, but never, `many`. */
  below(many) {
    return Math.floor(this.roll() * many);
  }

  pick(list) {
    return list[this.below(list.length)];
  }

  chance(part) {
    return this.roll() < part;
  }
}

/** The same small number for the same three, always: for things that should look scattered and hold still. */
export function scatter(x, y, salt = 0) {
  let mixed =
    Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263) + Math.imul(salt + 1, 982451653);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}
