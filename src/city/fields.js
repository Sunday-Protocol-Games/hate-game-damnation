// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What it's like to be somewhere. These are the numbers that the maps show, one for each tile:
//
//   grim      how unpleasant it is. The damned should have a lot of it, and the staff should have none
//   value     what the staff would pay to live or trade there
//   services  how well each service reaches it, from 0 to 100

import { catalog } from './catalog.js';
import { COUNT, SHORE, SIZE, at, isOnMap } from './land.js';

const GRIM_LOTS = { 1: [9, 3], 2: [30, 5], 3: [58, 8] }; // [how much, how far]

/** Adds something that's strongest in the middle and gone at `reach`. */
function spread(field, x, y, much, reach) {
  const [left, right] = [
    Math.max(0, Math.ceil(x - reach)),
    Math.min(SIZE - 1, Math.floor(x + reach)),
  ];
  const [top, bottom] = [
    Math.max(0, Math.ceil(y - reach)),
    Math.min(SIZE - 1, Math.floor(y + reach)),
  ];
  for (let down = top; down <= bottom; down++)
    for (let over = left; over <= right; over++) {
      const far = Math.hypot(over - x, down - y);
      if (far < reach) field[at(over, down)] += much * (1 - far / reach);
    }
}

export function survey(city) {
  const { land, grim, value, services, buildings, traffic, funding } = city;
  grim.fill(0);
  for (const field of Object.values(services)) field.fill(0);
  for (const building of buildings.values()) {
    const { kind, x, y, size, pop, lit } = building;
    const middle = (size - 1) / 2;
    const facts = catalog[kind];
    if (kind === 'torment' && pop > 0) {
      const [much, reach] = GRIM_LOTS[size];
      spread(grim, x + middle, y + middle, much, reach + middle);
    }
    if (!facts) continue;
    const works = !facts.burns || lit;
    if (facts.grim && (works || facts.group === 'heat'))
      spread(grim, x + middle, y + middle, facts.grim, facts.reach + middle);
    if (facts.service && works) {
      const paid = (funding[facts.service] ?? 100) / 100;
      const awake = !facts.drinks || building.awake ? 1 : 0.7;
      // Twice what's needed in the middle, so that it's good for half of the way out before it fades.
      spread(
        services[facts.service],
        x + middle,
        y + middle,
        190 * paid * awake,
        facts.reach * (0.6 + 0.4 * paid) + middle,
      );
    }
  }
  for (const field of Object.values(services))
    for (let tile = 0; tile < COUNT; tile++) if (field[tile] > 100) field[tile] = 100;
  const lavaView = new Float32Array(COUNT);
  for (let tile = 0; tile < COUNT; tile++) {
    const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
    if (traffic[tile] > 50) spread(grim, x, y, (traffic[tile] - 50) / 7, 3);
    if (land.tree[tile]) spread(grim, x, y, -2.2 * land.tree[tile], 2.5);
    // Only the shore counts: nobody can see the middle of a lake for the edge of it.
    if (
      land.lava[tile] &&
      (!isLava(land, x - 1, y) ||
        !isLava(land, x + 1, y) ||
        !isLava(land, x, y - 1) ||
        !isLava(land, x, y + 1))
    )
      spread(lavaView, x, y, 9, 5);
  }
  for (let tile = 0; tile < COUNT; tile++) {
    const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
    const nice =
      62 +
      Math.min(26, lavaView[tile]) +
      Math.min(24, (land.corner(x, y) - SHORE) * 3.2) +
      services.schooling[tile] * 0.14 +
      services.learning[tile] * 0.16 +
      services.health[tile] * 0.16 +
      services.warmth[tile] * 0.1 +
      services.gloom[tile] * 0.06 -
      Math.max(-55, grim[tile]) * 0.95;
    // It takes a while for word to get round.
    value[tile] = Math.max(0, Math.min(255, value[tile] * 0.6 + nice * 0.4));
  }
}

const isLava = (land, x, y) => !isOnMap(x, y) || land.lava[at(x, y)];

/** The middle of a building, on average: what a field comes to there. */
export function under(field, { x, y, size }) {
  let sum = 0;
  for (let down = y; down < y + size; down++)
    for (let over = x; over < x + size; over++) sum += field[at(over, down)];
  return sum / (size * size);
}
