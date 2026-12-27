// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The walkthrough is entirely correct, or this fails.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildings } from '../content/buildings.js';
import { cryptids } from '../content/cryptids.js';
import { scenarios as contracts } from '../content/places.js';
import { build } from './planner.js';
import { City } from '../src/city/index.js';
import { cheats } from '../src/cheats.js';
import { SOULS_PER_KEEPER, WORKERS, catalog, prices } from '../src/city/catalog.js';

const text = readFileSync(new URL('../docs/WALKTHROUGH.txt', import.meta.url), 'utf8');
const flat = text.replace(/\s+/g, ' ');

test('every building that can be bought is listed, with its price, its upkeep and its year', () => {
  for (const [kind, { group, cost, upkeep, from, heat, cups }] of Object.entries(catalog)) {
    if (group === 'honor') continue;
    const row = text.split('\n').find((one) => one.startsWith(`   ${buildings[kind].name}  `));
    assert.ok(row, kind);
    const [, ...numbers] = row.match(/ {2,}(\d+) +([\d.]+) +(\d{4})/);
    assert.deepEqual(numbers.map(Number), [cost, upkeep, from], kind);
    if (heat) assert.ok(row.includes(`makes ${heat} hellfire`), kind);
    if (cups) assert.ok(row.includes(`makes ${cups} coffee`), kind);
  }
});

test('the other numbers are right', () => {
  assert.ok(
    flat.includes(
      `light zone ${prices.zone}, dense zone ${prices.dense}, road ${prices.road} (over lava ${prices.roadOverLava}), track ${prices.rail} (over lava ${prices.railOverLava}), wire ${prices.wire} (over lava ${prices.wireOverLava}), pipe ${prices.pipe}, trees ${prices.tree}, moving land ${prices.land}`,
    ),
  );
  assert.equal(SOULS_PER_KEEPER, 9);
  assert.equal(WORKERS, 0.52);
  assert.equal(catalog.mine.burns, 520);
});

test('every contract, creature and code is in it', () => {
  for (const { name, goal } of Object.values(contracts)) {
    assert.ok(flat.includes(name.toUpperCase()), name);
    assert.ok(flat.includes(goal.replace(/\.$/, '')), goal);
  }
  for (const { name } of Object.values(cryptids)) assert.ok(text.includes(`   ${name}  `), name);
  const listed = [
    ...text
      .split('11. CHEAT CODES')
      .at(-1)
      .matchAll(/^ {3}([A-Z ]+?) {3,}\S/gm),
  ];
  assert.deepEqual(
    listed.map(([, code]) => code).filter((code) => code.trim()),
    Object.keys(cheats),
  );
});

test('the opening, tile by tile, makes a town that pays', () => {
  for (const seed of [1, 2]) {
    const city = new City({ seed, hills: 0, lava: 0, woods: 0.3, terms: 'easy' });
    city.hasDisasters = false;
    const [x, y] = city.start;
    for (const [tool, ...where] of [
      ['road', x, y, x + 26, y],
      ['burner', x + 4, y + 2],
      ['torment', x + 6, y + 1, x + 13, y + 3],
      ['quarters', x + 14, y - 3, x + 24, y - 1],
      ['trade', x + 15, y + 1, x + 20, y + 2],
      ['wire', x + 14, y + 1, x + 14, y],
    ])
      assert.equal(build(city, tool, ...where), null, tool);
    const months = (many) => {
      for (let day = 0; day < many * 30; day++) city.day();
    };
    months(14);
    assert.ok(city.staff > 100 && city.souls > 100, `${city.staff} and ${city.souls}`);
    for (const [tool, ...where] of [
      ['roaster', x + 18, y - 5],
      ['pipe', x + 18, y - 3, x + 18, y - 1],
      ['line', x + 9, y + 4],
    ])
      assert.equal(build(city, tool, ...where), null, tool);
    const { misery } = city;
    months(14);
    assert.ok(city.misery > misery && city.coffee.made > 0);
    assert.ok(city.budget.net > 0, `makes ${city.budget.net}`);
  }
});
