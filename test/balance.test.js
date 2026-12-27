// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Whether it's a game: an ordinary Commissioner, who reads the Budget window and not much else, has to be able to make a city that grows and
// pays, on each of the terms. It isn't quick, since it plays for sixty years.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Planner } from './planner.js';

for (const [terms, years, staff] of [
  ['easy', 24, 4000],
  ['fair', 24, 2500],
  ['hard', 24, 1000],
])
  test(`an ordinary Commissioner does well enough on "${terms}" terms`, () => {
    const planner = new Planner({ terms, seed: 3 });
    const { city } = planner;
    let poorest = Infinity;
    for (let year = 0; year < years; year++) {
      planner.years(1);
      poorest = Math.min(poorest, city.coins);
    }
    assert.ok(poorest > 0, `never broke: ${Math.round(poorest)}`);
    assert.ok(city.staff > staff, `staff ${city.staff}`);
    assert.ok(
      city.misery > 55 && city.comfort > 50,
      `misery ${Math.round(city.misery)}, comfort ${Math.round(city.comfort)}`,
    );
  });
