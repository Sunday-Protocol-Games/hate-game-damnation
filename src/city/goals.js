// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What a new Commissioner is asked to do on the first day, and what each of the contracts asks for. The words are in
// content/places.js, under the same names.

import { City } from './index.js';
import { SIZE, at } from './land.js';
import { disasters } from './trouble.js';

const count = (city, kind) =>
  [...city.buildings.values()].filter((one) => one.kind === kind).length;
const zoned = ({ land }, zone) =>
  land.zone.reduce((sum, one) => sum + (one % 4 === zone && one ? 1 : 0), 0);

/** In order. Each is done as soon as it's true, whichever way it was done. */
export const firstDay = {
  torment: (city) => zoned(city, 3) >= 12,
  burner: (city) => count(city, 'burner') > 0,
  wire: (city) => city.land.zone.some((zone, tile) => zone % 4 === 3 && city.hot[tile]),
  quarters: (city) =>
    zoned(city, 1) >= 12 &&
    city.land.zone.some((zone, tile) => zone % 4 === 1 && zone && city.hot[tile]),
  trade: (city) => zoned(city, 2) >= 6,
  go: (city) => city.staff > 40 && city.souls > 20,
  coffee: (city) =>
    [...city.buildings.values()].some((one) => one.kind === 'quarters' && one.awake),
  grim: (city) =>
    ['line', 'speaker', 'cartyard', 'hold', 'blowers', 'slides', 'password', 'replyall'].some(
      (kind) => [...city.buildings.values()].some((one) => one.kind === kind && one.lit),
    ),
  advisors: (city) => city.goals.includes('advisors'),
};

/** Marks what's been done, and gives back the names of whatever's new. */
export function checkFirstDay(city) {
  const fresh = Object.keys(firstDay).filter(
    (id) => id !== 'advisors' && !city.goals.includes(id) && firstDay[id](city),
  );
  city.goals.push(...fresh);
  return fresh;
}

const half = (city, isEast, kind) =>
  [...city.buildings.values()].reduce(
    (sum, one) => sum + (one.kind === kind && one.x >= SIZE / 2 === isEast ? one.pop : 0),
    0,
  );

/**
 * The contracts. `until` is the last year, `isWon` is asked every month, and `progress` is what the window shows: how
 * much there is, and how much there has to be.
 */
export const scenarios = {
  backlog: {
    options: {
      seed: 23,
      terms: 'fair',
      start: 1912,
      hills: 0.35,
      lava: 0.35,
      woods: 0.35,
      shape: 'lakes',
    },
    set: (city) => Object.assign(city, { queue: 9000, coins: 25000 }),
    until: 1930,
    progress: (city) => [
      [city.souls, 20000, 'damned'],
      [Math.round(city.misery), 70, 'misery'],
    ],
  },
  cold: {
    options: {
      seed: 77,
      terms: 'fair',
      start: 1920,
      hills: 0.75,
      lava: 0.2,
      woods: 0.5,
      shape: 'lakes',
    },
    set: (city) => Object.assign(city, { coins: 20000 }),
    each: (city) => {
      if (city.months % 9 === 0 && city.staff > 100 && !city.isCold) disasters.cold(city);
    },
    until: 1940,
    progress: (city) => [[city.staff, 5000, 'staff']],
  },
  founder: {
    options: {
      seed: 26,
      terms: 'fair',
      start: 1929,
      hills: 0.2,
      lava: 0.3,
      woods: 0.3,
      shape: 'coast',
    },
    set: (city) => {
      const [x, y] = city.start;
      for (let over = x; over <= x + 14; over++) city.land.road[at(over, y)] = 1;
      // What the Founder left. The Mine alone burns twice the hellfire that there is, and earns less than its upkeep:
      // whoever takes it down first has understood the contract.
      for (const [kind, over, down] of [
        ['burner', 2, 1],
        ['mine', 5, 1],
        ['exchange', 8, 1],
      ]) {
        for (let dy = 0; dy < 3; dy++)
          for (let dx = 0; dx < 3; dx++) city.land.tree[at(x + over + dx, y + down + dy)] = 0;
        city.place({ kind, x: x + over, y: y + down });
      }
      return Object.assign(city, {
        coins: 25000,
        loans: Array.from({ length: 10 }, (_, one) => ({ rate: 3 + one * 0.3, year: 1928 })),
        holding: 4000,
        course: 0.31,
        courses: [1, 1.4, 2.2, 3.9, 5.1, 2, 0.8, 0.31],
      });
    },
    until: 1955,
    progress: (city) => [[10 - city.loans.length, 10, 'paid']],
  },
  river: {
    options: {
      seed: 12,
      terms: 'fair',
      start: 1925,
      hills: 0.3,
      lava: 0.55,
      woods: 0.3,
      shape: 'river',
    },
    set: (city) => Object.assign(city, { coins: 25000 }),
    until: 1950,
    progress: (city) => [
      [half(city, false, 'quarters'), 3000, 'west'],
      [half(city, true, 'torment'), 6000, 'east'],
    ],
  },
  modern: {
    options: {
      seed: 33,
      terms: 'fair',
      start: 1995,
      hills: 0.3,
      lava: 0.35,
      woods: 0.4,
      shape: 'coast',
    },
    set: (city) => Object.assign(city, { coins: 60000 }),
    until: 2030,
    progress: (city) => [
      [city.staff, 20000, 'staff'],
      [city.souls, 40000, 'damned'],
      [Math.round(city.misery), 80, 'misery'],
    ],
  },
};

export function openScenario(id, name) {
  const { options, set } = scenarios[id];
  const city = set(new City({ ...options, name }));
  city.scenario = id;
  city.takeStock();
  return city;
}

/** Every month: 'won', 'lost', or nothing yet. */
export function judge(city) {
  const scenario = scenarios[city.scenario];
  if (!scenario || city.verdict) return null;
  scenario.each?.(city);
  if (scenario.progress(city).every(([has, needs]) => has >= needs)) city.verdict = 'won';
  else if (city.year > scenario.until) city.verdict = 'lost';
  return city.verdict ?? null;
}
