// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What goes wrong. Each one can also be asked for, from the menu, by whoever has saved first.

import { catalog } from './catalog.js';
import { COUNT, SIZE, at, isOnMap, neighbors } from './land.js';

export const disasters = {
  /** The cold. It goes from lot to lot, as a fire would somewhere warmer, and the stokers put it out. */
  cold(city, place) {
    const start = place ?? somewhere(city, () => true);
    if (!start) return false;
    freeze(city, at(start.x, start.y));
    city.tell('cold', start);
    return true;
  },

  /** An angel comes down, walks through whatever's in the way, and is quite sure about it. */
  angel(city, place) {
    const start =
      place ?? somewhere(city, ({ kind }) => kind !== 'quarters') ?? somewhere(city, () => true);
    if (!start) return false;
    city.angel = {
      x: start.x,
      y: start.y,
      days: 26,
      dx: city.dice.pick([-1, 1]),
      dy: city.dice.pick([-1, 0, 1]),
    };
    city.tell('angel', start);
    return true;
  },

  /** Everybody in one pit begins to look forward to things. */
  hope(city, place) {
    const start =
      place ??
      somewhere(
        city,
        ({ kind }) => kind === 'torment',
        ({ hope }) => hope,
      );
    if (!start) return false;
    start.hope = 100;
    start.sings = 4;
    city.tell('hope', start);
    return true;
  },

  /** Three people with a trolley. They look at whatever isn't being paid for. */
  audit(city) {
    if (city.audit) return false;
    city.audit = 3;
    city.tell('audit');
    return true;
  },

  /** Out of the lava, for something to eat. It's only a baby. */
  kraken(city) {
    const { land, dice } = city;
    const shore = [];
    for (let tile = 0; tile < COUNT; tile++)
      if (
        land.building[tile] &&
        [...neighbors(tile % SIZE, Math.floor(tile / SIZE))].some(([x, y]) => land.lava[at(x, y)])
      )
        shore.push(tile);
    if (!shore.length) return false;
    const tile = dice.pick(shore);
    const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
    city.tell('kraken', { x, y });
    for (let down = y - 1; down <= y + 1; down++)
      for (let over = x - 1; over <= x + 1; over++)
        if (isOnMap(over, down)) wreck(city, at(over, down));
    city.sight('kraken', x, y);
    return true;
  },
};

/** Any building that fits, or the one that has the most of something. */
function somewhere(city, fits, much) {
  const all = [...city.buildings.values()].filter((one) => !one.isEmpty && fits(one));
  if (!all.length) return null;
  return much
    ? all.reduce((best, one) => (much(one) > much(best) ? one : best))
    : city.dice.pick(all);
}

export function wreck(city, tile) {
  const { land } = city;
  const id = land.building[tile];
  if (id) {
    const { x, y, size } = city.remove(id);
    for (let down = y; down < y + size; down++)
      for (let over = x; over < x + size; over++) land.rubble[at(over, down)] = 1;
  } else if (land.road[tile] || land.rail[tile] || land.wire[tile]) {
    if (!land.lava[tile]) land.rubble[tile] = 1;
  }
  for (const layer of ['road', 'rail', 'wire', 'tree']) land[layer][tile] = 0;
  city.isStale = true;
}

function freeze(city, tile) {
  const { land } = city;
  const building = city.buildings.get(land.building[tile]);
  if (!building) {
    if (!land.lava[tile]) land.frost[tile] = 24;
    return;
  }
  for (let y = building.y; y < building.y + building.size; y++)
    for (let x = building.x; x < building.x + building.size; x++) land.frost[at(x, y)] = 34;
  building.frozen = true;
  building.lit = false;
}

/** Every day. */
export function goOn(city) {
  const { land, dice, services } = city;
  let isCold = false;
  if (land.frost.some((days) => days)) {
    const more = [];
    for (let tile = 0; tile < COUNT; tile++) {
      if (!land.frost[tile]) continue;
      isCold = true;
      const warmth = services.warmth[tile] / 100;
      const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
      land.frost[tile] = Math.max(0, land.frost[tile] - 1 - Math.round(warmth * 5));
      if (dice.chance(0.075 * (1 - warmth) ** 2))
        for (const [nx, ny] of neighbors(x, y))
          if (land.building[at(nx, ny)] && !land.frost[at(nx, ny)] && dice.chance(0.5))
            more.push(at(nx, ny));
      const building = city.buildings.get(land.building[tile]);
      if (building?.frozen && at(building.x, building.y) === tile) {
        if (!land.frost[tile]) {
          building.frozen = false;
          city.isStale = true;
        } else if (dice.chance(0.012 * (1 - warmth))) wreck(city, tile);
      }
    }
    for (const tile of more) freeze(city, tile);
    // Whatever's thawed around the edges is thawed.
    for (const building of city.buildings.values())
      if (building.frozen && !land.frost[at(building.x, building.y)]) building.frozen = false;
  }
  city.isCold = isCold;
  if (city.angel) {
    const { angel } = city;
    if (angel.days % 2) wreck(city, at(angel.x, angel.y));
    if (dice.chance(0.3)) [angel.dx, angel.dy] = [dice.pick([-1, 0, 1]), dice.pick([-1, 0, 1])];
    const [x, y] = [angel.x + angel.dx, angel.y + angel.dy];
    if (isOnMap(x, y)) [angel.x, angel.y] = [x, y];
    else angel.dx = -angel.dx;
    if (--angel.days <= 0) {
      city.angel = null;
      city.tell('angelGone');
    }
  }
}

/** Every month. */
export function troubles(city) {
  const { dice, services } = city;
  for (const building of city.buildings.values()) {
    if (building.sings) {
      const gloom = services.gloom[at(building.x, building.y)] / 100;
      const gone = Math.round(building.pop * 0.24 * (1 - gloom * 0.7));
      building.pop -= gone;
      city.released += gone;
      building.sings = gloom > 0.6 ? 0 : building.sings - 1;
      if (!building.sings) building.hope = 30;
      else if (dice.chance(0.4 * (1 - gloom))) {
        const next = [...city.buildings.values()].find(
          (one) =>
            one.kind === 'torment' &&
            !one.sings &&
            one.hope > 25 &&
            Math.abs(one.x - building.x) < 5 &&
            Math.abs(one.y - building.y) < 5,
        );
        if (next) Object.assign(next, { sings: 3, hope: 100 });
      }
    } else if (
      building.kind === 'torment' &&
      building.hope > 88 &&
      building.pop > 60 &&
      dice.chance(0.12)
    )
      disasters.hope(city, building);
  }
  if (city.audit && --city.audit === 0) {
    city.audit = null;
    const short = Object.values(city.funding).filter((paid) => paid < 70).length;
    if (short || city.coins < 0) {
      const fine = Math.round(Math.min(4000, 300 + city.staff * 0.12) * Math.max(1, short));
      city.coins -= fine;
      city.tell('fined', { coins: fine });
    } else {
      const gift = Math.round(Math.min(2500, 250 + city.staff * 0.05));
      city.coins += gift;
      city.tell('passed', { coins: gift });
    }
  }
  if (!city.hasDisasters || city.months < 40 || city.staff < 400 || city.angel || city.isCold)
    return;
  if (dice.chance(0.013 * city.terms.luck))
    disasters[dice.pick(['cold', 'cold', 'angel', 'audit', 'audit', 'kraken'])](city);
}

export const isWrecked = (kind) => !catalog[kind];
