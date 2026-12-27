// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advise } from '../src/city/advice.js';
import { catalog, prices } from '../src/city/catalog.js';
import { Dice } from '../src/city/dice.js';
import { checkFirstDay, judge, openScenario, scenarios } from '../src/city/goals.js';
import { City, pack, unpack } from '../src/city/index.js';
import { CORNERS, SHORE, SIZE, at } from '../src/city/land.js';
import { borrow, budgetFor, repay, trade } from '../src/city/money.js';
import { BLANK, CRYPTIDS, haunts, sight, spot } from '../src/city/sightings.js';
import { makeLand } from '../src/city/terrain.js';
import { carryOut, line, planFor, takeBack, tools } from '../src/city/tools.js';
import { disasters } from '../src/city/trouble.js';
import { cheatFor, cheats } from '../src/cheats.js';
import { build } from './planner.js';

const flat = (options = {}) => {
  const city = new City({ seed: 3, hills: 0, lava: 0, woods: 0, ...options });
  city.hasDisasters = false;
  return city;
};
const live = (city, months) => {
  for (let day = 0; day < months * 30; day++) city.day();
  return city;
};

/** The smallest city that works: a road, a burner, some pits, homes and shops, all joined up. */
function village(options) {
  const city = flat(options);
  const [x, y] = city.start;
  assert.equal(build(city, 'road', x, y, x + 26, y), null);
  assert.equal(build(city, 'burner', x + 3, y + 3), null);
  assert.equal(build(city, 'torment', x + 5, y + 1, x + 12, y + 3), null);
  assert.equal(build(city, 'quarters', x + 14, y - 3, x + 24, y - 1), null);
  assert.equal(build(city, 'trade', x + 15, y + 1, x + 20, y + 2), null);
  build(city, 'wire', x + 13, y - 1, x + 13, y + 1);
  build(city, 'wire', x + 13, y + 1, x + 15, y + 1);
  return city;
}

test('dice are the same from the same seed', () => {
  const [one, other] = [new Dice(5), new Dice(5)];
  for (let turn = 0; turn < 50; turn++) assert.equal(one.roll(), other.roll());
});

test('land never has a step of more than one, and lava lies flat', () => {
  for (const shape of ['lakes', 'river', 'coast'])
    for (const seed of [1, 2, 3]) {
      const land = makeLand({ seed, hills: 1, lava: 0.5, shape });
      for (let y = 0; y < CORNERS; y++)
        for (let x = 1; x < CORNERS; x++)
          assert.ok(
            Math.abs(land.corner(x, y) - land.corner(x - 1, y)) <= 1 &&
              Math.abs(land.corner(y, x) - land.corner(y, x - 1)) <= 1,
          );
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) if (land.lava[at(x, y)]) assert.equal(land.top(x, y), SHORE);
    }
});

test('raising a tile brings the land around it along', () => {
  const city = flat();
  for (let turn = 0; turn < 4; turn++) assert.equal(build(city, 'raise', 40, 40), null);
  assert.equal(city.land.top(40, 40), SHORE + 5);
  for (let x = 1; x < CORNERS; x++)
    assert.ok(Math.abs(city.land.corner(x, 40) - city.land.corner(x - 1, 40)) <= 1);
});

test('a line has one corner in it, and no gaps', () => {
  const tiles = line(3, 3, 9, 6);
  assert.deepEqual(tiles.at(-1), [9, 6]);
  for (let step = 1; step < tiles.length; step++)
    assert.equal(
      Math.abs(tiles[step][0] - tiles[step - 1][0]) + Math.abs(tiles[step][1] - tiles[step - 1][1]),
      1,
    );
});

test('every tool makes a plan everywhere, and never by itself', () => {
  const city = flat({ lava: 0.4 });
  const before = JSON.stringify(city.save());
  for (const tool of Object.keys(tools))
    for (const [x, y] of [
      [0, 0],
      [SIZE - 1, SIZE - 1],
      [50, 50],
      [4, city.start[1]],
    ])
      assert.ok(planFor(city, tool, x, y, Math.min(SIZE - 1, x + 3), y));
  assert.equal(JSON.stringify(city.save()), before);
});

test('building costs what it says, and taking it back gives it back', () => {
  const city = flat();
  const before = JSON.stringify(city.save());
  const undone = [];
  for (const [tool, ...where] of [
    ['road', 10, 10, 20, 14],
    ['quarters', 12, 16, 16, 18],
    ['burner', 30, 30],
    ['raise', 60, 60],
    ['lava', 70, 70],
    ['clear', 29, 29, 31, 31],
    ['tree', 5, 5, 8, 8],
  ]) {
    const plan = planFor(city, tool, ...where);
    assert.equal(plan.why, null, tool);
    const { coins } = city;
    undone.push(carryOut(city, plan));
    assert.equal(city.coins, coins - plan.cost);
  }
  while (undone.length) takeBack(city, undone.pop());
  const after = city.save();
  const was = JSON.parse(before);
  for (const key of ['land', 'coins']) assert.deepEqual(after[key], was[key]);
  assert.equal(after.buildings.length, 0);
});

test('what cannot be built says why', () => {
  const city = flat({ start: 1915 });
  assert.equal(planFor(city, 'burner', 0, 0).why, 'edge');
  assert.equal(planFor(city, 'tap', 40, 40).why, 'future');
  assert.equal(planFor(city, 'beach', 40, 40).why, 'dry');
  assert.equal(planFor(city, 'statue', 40, 40).why, 'unearned');
  build(city, 'burner', 40, 40);
  assert.equal(planFor(city, 'burner', 41, 41).why, 'taken');
  assert.equal(planFor(city, 'raise', 40, 40).why, 'undermined');
  city.coins = 5;
  assert.equal(planFor(city, 'burner', 60, 60).why, 'poor');
});

test('a small city comes to life, and pays', () => {
  const city = live(village(), 40);
  assert.ok(city.staff > 150, `staff ${city.staff}`);
  assert.ok(city.souls > 120, `souls ${city.souls}`);
  assert.ok(city.isJoined);
  assert.ok(city.budget.income.souls > 0 && city.budget.income.quarters > 0);
});

test('nobody comes without hellfire, or without a road', () => {
  const dark = village();
  const burner = [...dark.buildings.values()].find(({ kind }) => kind === 'burner');
  dark.remove(burner.id);
  assert.equal(live(dark, 12).staff, 0);
  const cut = village();
  build(cut, 'clear', 0, cut.start[1], 3, cut.start[1]);
  assert.equal(live(cut, 12).souls <= 40, true); // only whoever was already in line
});

test('grim things make pits pay more, and homes empty', () => {
  const [plain, grim] = [village(), village()];
  const [x, y] = grim.start;
  build(grim, 'line', x + 8, y + 5);
  build(grim, 'wire', x + 8, y + 4, x + 8, y + 4);
  live(plain, 30);
  live(grim, 30);
  assert.ok(grim.misery > plain.misery + 3, `${grim.misery} and ${plain.misery}`);
});

test('coffee gets through a pipe, and stops where the pipe does', () => {
  const city = village();
  const [x, y] = city.start;
  assert.equal(build(city, 'roaster', x + 17, y - 6), null);
  build(city, 'wire', x + 17, y - 4, x + 17, y - 4);
  build(city, 'pipe', x + 17, y - 4, x + 17, y - 2);
  city.takeStock();
  assert.equal(city.wet[at(x + 17, y - 2)], 1);
  assert.equal(city.wet[at(x + 5, y + 2)], 0);
});

test('certificates: ten at most, and each is paid back in full', () => {
  const city = flat();
  const { coins } = city;
  for (let one = 0; one < 10; one++) assert.ok(borrow(city));
  assert.ok(!borrow(city));
  assert.ok(budgetFor(city).outgo.loans > 0);
  while (city.loans.length) assert.ok(repay(city));
  assert.equal(city.coins, coins);
});

test('the Exchange needs an Exchange', () => {
  const city = flat({ start: 1930 });
  assert.ok(!trade(city, 1000));
  build(city, 'burner', 40, 40);
  assert.equal(build(city, 'exchange', 43, 40), null);
  city.takeStock();
  assert.ok(trade(city, 1000));
  city.course *= 2;
  const { coins } = city;
  assert.ok(trade(city, -Infinity));
  assert.equal(Math.round(city.coins - coins), 2000);
  assert.equal(city.holding, 0);
});

test('every disaster can happen, and the city goes on', () => {
  for (const id of Object.keys(disasters)) {
    const city = live(village({ lava: 0.3 }), 20);
    disasters[id](city);
    live(city, 8);
    assert.ok(Number.isFinite(city.coins), id);
    for (const { x, y, size, id: which } of city.buildings.values())
      for (let down = y; down < y + size; down++)
        for (let over = x; over < x + size; over++)
          assert.equal(city.land.building[at(over, down)], which);
  }
});

test('all twelve coins can be had', () => {
  const city = flat();
  for (const id of Object.keys(haunts)) {
    sight(city, id, 5, 5);
    assert.equal(spot(city), id);
  }
  assert.equal(city.album.length, CRYPTIDS.length);
  assert.equal(city.album.at(-1), BLANK);
});

test('a city comes back from a drawer exactly as it was', () => {
  const city = live(village(), 18);
  const text = JSON.stringify(city.save());
  const other = City.load(JSON.parse(text));
  assert.equal(JSON.stringify(other.save()), text);
  other.hasDisasters = false;
  live(other, 6);
  assert.ok(other.staff > 0);
  assert.throws(() => City.load({ version: 99 }));
});

test('packing a layer loses nothing', () => {
  const list = Uint8Array.from({ length: 900 }, (_, index) => (index % 7 ? 3 : index % 5));
  assert.deepEqual(unpack(pack(list), new Uint8Array(900)), list);
});

test('the first day can be done, step by step', () => {
  const city = village();
  live(city, 14);
  checkFirstDay(city);
  for (const id of ['torment', 'burner', 'wire', 'quarters', 'trade', 'go'])
    assert.ok(city.goals.includes(id), id);
});

test('every contract opens, runs, and can be judged', () => {
  for (const id of Object.keys(scenarios)) {
    const city = openScenario(id, 'Test');
    live(city, 2);
    assert.equal(judge(city), null, id);
    city.days = (scenarios[id].until + 1 - 1900) * 360;
    assert.equal(judge(city), 'lost', id);
  }
});

test('the advisors only say what is so', () => {
  const none = advise(flat()).map(({ id }) => id);
  assert.ok(none.includes('noheat') && none.includes('nopits'));
  const city = live(village(), 30);
  assert.ok(!advise(city).some(({ id }) => ['noheat', 'nopits', 'noroad'].includes(id)));
});

test('nothing costs less than nothing', () => {
  for (const [kind, { cost, upkeep }] of Object.entries(catalog))
    assert.ok(cost >= 0 && upkeep >= 0, kind);
  for (const price of Object.values(prices)) assert.ok(price >= 0);
});

test('an event only carries a name for an id when it is a creature', () => {
  const city = live(village(), 10);
  const [home] = [...city.buildings.values()].filter(({ kind }) => kind === 'quarters');
  city.tell('empty', home);
  city.tell('sighting', { id: 'yeti', x: 1, y: 1 });
  const [empty, seen] = city.takeEvents().slice(-2);
  assert.equal(empty.id, undefined);
  assert.equal(empty.kind, 'quarters');
  assert.equal(seen.id, 'yeti');
});

test('a sign with the right words on it comes true, and any other is only a sign', () => {
  const city = live(village({ lava: 0.3 }), 8);
  assert.equal(cheatFor('Welcome to Dreadham'), null);
  for (const words of Object.keys(cheats))
    assert.equal(typeof cheatFor(words.toLowerCase() + '!')(city), 'string');
  assert.ok(city.coins > 10000 && city.queue >= 2000 && city.sighting);
  assert.notEqual(planFor(city, 'thread', 80, 80).why, 'future');
  assert.ok(City.load(city.save()).isEarly);
});
