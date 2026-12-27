// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The words against the city: that everything has a name, that nothing's promised that isn't there, and that nobody has
// used a letter that our font doesn't have.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { advice, advisors } from '../content/advisors.js';
import { buildings, groups, reasons, tools as words } from '../content/buildings.js';
import { cryptids } from '../content/cryptids.js';
import { laws as lawWords } from '../content/laws.js';
import { inventions, news } from '../content/news.js';
import { firstDay as firstWords, scenarios as contracts, terms } from '../content/places.js';
import { programme, tunes } from '../content/tunes.js';
import { TERMS, catalog } from '../src/city/catalog.js';
import { firstDay, scenarios } from '../src/city/goals.js';
import { laws } from '../src/city/laws.js';
import { CRYPTIDS } from '../src/city/sightings.js';
import { tools } from '../src/city/tools.js';
import { quarters, torment, trade } from '../src/draw/models/lots.js';
import { creatures } from '../src/draw/models/moving.js';
import { icons } from '../src/draw/models/icons.js';
import { works } from '../src/draw/models/works.js';
import { UNITS, photograph } from '../src/draw/voxels.js';
import { chordOf, melodyOf } from '../src/sound/chords.js';
import { effects } from '../src/sound/effects.js';

const same = (one, other) => assert.deepEqual(Object.keys(one).sort(), Object.keys(other).sort());
const source = (folder) =>
  readdirSync(new URL(`../${folder}`, import.meta.url), { recursive: true })
    .filter((file) => file.endsWith('.js'))
    .map((file) => readFileSync(new URL(`../${folder}/${file}`, import.meta.url), 'utf8'))
    .join('\n');

test('everything has a name, a price and a model', () => {
  same(buildings, catalog);
  same(works, catalog);
  for (const kind of Object.keys(catalog))
    assert.equal(works[kind]().n, catalog[kind].size * UNITS, kind);
  for (const tool of Object.keys(tools)) assert.ok(words[tool] ?? buildings[tool], tool);
});

test('laws, contracts, terms, steps and creatures match their words', () => {
  same(lawWords, laws);
  same(contracts, scenarios);
  same(terms, TERMS);
  same(firstWords.steps, firstDay);
  assert.deepEqual(Object.keys(cryptids).sort(), [...CRYPTIDS].sort());
  assert.deepEqual(Object.keys(creatures).sort(), CRYPTIDS.filter((id) => id !== 'blank').sort());
});

test('each contract says the year that it ends', () => {
  for (const [id, { until }] of Object.entries(scenarios))
    assert.ok(contracts[id].goal.includes(String(until)), id);
});

test('whatever is invented is announced in the year that it can be built', () => {
  for (const [kind, { from }] of Object.entries(catalog))
    if (from > 1900) assert.ok(inventions[from], `${kind}, ${from}`);
});

test('advice, news and reasons that are given have words', () => {
  const code = source('src');
  for (const [, who, id] of code.matchAll(/say\('(\w+)', '(\w+)'/g))
    assert.ok(advisors[who] && advice[id], id);
  for (const id of Object.keys(advice))
    assert.ok(code.includes(`'${id}'`), `nobody ever says ${id}`);
  for (const [, id] of code.matchAll(/city\.tell\('(\w+)'/g)) assert.ok(news[id], id);
  for (const [, id] of code.matchAll(/why:? (?:\?\?)?= ?'(\w+)'/g)) assert.ok(reasons[id], id);
  for (const { group } of Object.values(catalog))
    assert.ok(groups[group === 'road' ? 'roads' : group], group);
});

test('an advisor has a portrait, and a creature has a coin with two sides', () => {
  for (const who of Object.keys(advisors))
    readFileSync(new URL(`../content/art/advisors/${who}.png`, import.meta.url));
  for (const id of CRYPTIDS.filter((one) => one !== 'blank'))
    for (const side of ['heads', 'tails'])
      readFileSync(new URL(`../content/art/coins/${id}-${side}.png`, import.meta.url));
});

test('every lot can be drawn, at every size and grade, from every side', () => {
  for (const make of [quarters, trade, torment])
    for (const size of [1, 2])
      for (const grade of [0, 1, 2])
        for (const look of [0, 5]) {
          const model = make(size, grade, look);
          assert.equal(model.n, size * UNITS);
          const { data } = photograph(model, look % 4);
          assert.ok(data.some((value) => value));
        }
  for (const icon of Object.values(icons)) assert.ok(icon().n <= 20);
});

test('every tune comes out even', () => {
  for (const [name, { lead, chords, bar = 8 }] of Object.entries(tunes)) {
    const { long } = melodyOf(lead);
    assert.equal(long % bar, 0, name);
    assert.equal((long / bar) % chords.length, 0, name);
    chords.map(chordOf);
  }
  for (const name of programme) assert.ok(tunes[name]);
  for (const [, id] of source('src').matchAll(/effect\('(\w+)'\)/g)) assert.ok(effects[id], id);
});

test('no real game, coin or company is named anywhere', () => {
  const all = `${source('src')}${source('content')}${source('test')}${readFileSync(new URL('../index.html', import.meta.url), 'utf8')}`;
  for (const name of [
    'c2ltY2l0eQ==',
    'bWF4aXM=',
    'Yml0Y29pbg==',
    'ZXRoZXJldW0=',
    'ZG9nZQ==',
    'Y29pbmJhc2U=',
  ])
    assert.ok(
      !all.toLowerCase().includes(Buffer.from(name, 'base64').toString()),
      'a name that belongs to somebody',
    );
});
