// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A very ordinary Commissioner, for the tests: builds blocks along a main road, a few at a time, whenever there's
// money and something's wanted. If this one can make a city that pays, so can a person.

import { City } from '../src/city/index.js';
import { catalog } from '../src/city/catalog.js';
import { DENSE, at } from '../src/city/land.js';
import { carryOut, planFor } from '../src/city/tools.js';

export function build(city, tool, ...where) {
  const plan = planFor(city, tool, ...where);
  if (plan.why) return plan.why;
  carryOut(city, plan);
  return null;
}

export class Planner {
  constructor(options = {}) {
    this.city =
      options.city ??
      new City({ seed: 3, hills: 0, lava: 0, woods: 0.2, terms: 'easy', ...options });
    this.city.hasDisasters = options.disasters ?? false;
    this.blocks = [];
    this.next = 0;
    this.notes = [];
    const { city } = this;
    const [x, y] = city.start;
    this.y = y;
    build(city, 'road', x, y, 30, y);
    this.reach = 30;
    this.plan();
  }

  /** Blocks of 8 by 6 between the streets, the homes to the north and the pits to the south. */
  plan() {
    for (let column = 0; column < 12; column++)
      for (const [row, side] of [
        [0, -1],
        [0, 1],
        [1, -1],
        [1, 1],
        [2, -1],
        [2, 1],
        [3, -1],
        [3, 1],
        [4, -1],
        [4, 1],
      ])
        this.blocks.push({
          x: 10 + column * 9,
          y: side < 0 ? this.y - 7 - row * 7 : this.y + 1 + row * 7,
          side,
          row,
          column,
        });
    this.blocks.sort((one, other) => one.column + one.row * 1.4 - other.column - other.row * 1.4);
    // Not where most of it is lava, or a cliff.
    const { land } = this.city;
    this.blocks = this.blocks.filter(({ x, y }) => {
      if (y < 2 || y > 119) return false;
      let bad = 0;
      for (let down = y; down < y + 6; down++)
        for (let over = x; over < x + 8; over++)
          if (land.lava[at(over, down)] || land.range(over, down) > 1) bad++;
      return bad < 7;
    });
  }

  /** The streets around a block, the zone in it, a pipe and a wire. */
  open(zone, side) {
    const { city } = this;
    const at = this.blocks.findIndex((block) => block.side === side);
    if (at < 0) return false;
    const { x, y } = this.blocks[at];
    if (city.coins < 1400) return false;
    this.blocks.splice(at, 1);
    build(city, 'road', x - 1, this.y, x - 1, side < 0 ? y - 1 : y + 6);
    build(city, 'road', x + 8, this.y, x + 8, side < 0 ? y - 1 : y + 6);
    build(city, 'road', x - 1, this.y, x + 8, this.y);
    build(city, 'road', x - 1, side < 0 ? y - 1 : y + 6, x + 8, side < 0 ? y - 1 : y + 6);
    build(city, 'pipe', x + 3, this.y, x + 3, side < 0 ? y : y + 5);
    build(city, 'pipe', 8, this.y, x + 3, this.y);
    build(city, 'wire', x, this.y, x, side < 0 ? y : y + 5);
    build(city, 'wire', 9, this.y, x, this.y);
    build(city, zone, x, y, x + 7, y + 5);
    return true;
  }

  /** Something with a size, in the middle of the next block on that side, with the rest left for others. */
  civic(kind, side) {
    const { city } = this;
    this.sites ??= { '-1': [], 1: [] };
    if (city.coins < catalog[kind].cost + 500 || city.year < catalog[kind].from) return false;
    const { size } = catalog[kind];
    if (!this.sites[side].length) {
      const block = this.blocks.find((one) => one.side === side);
      if (!block || !this.open('dezone', side)) return false;
      for (const [dx, dy] of [
        [1, 1],
        [4, 1],
        [1, 4],
        [4, 4],
      ])
        this.sites[side].push([block.x + dx, block.y + dy]);
      build(city, 'wire', block.x, block.y + 2, block.x + 7, block.y + 2);
      build(city, 'wire', block.x + 3, block.y, block.x + 3, block.y + 5);
    }
    // The first of the spots that's flat, dry and free.
    let [x, y] = [0, 0];
    let why = 'taken';
    while (why && this.sites[side].length) {
      [x, y] = this.sites[side].shift();
      why = size === 4 ? 'taken' : build(city, kind, x, y);
      if (why === 'poor') this.sites[side].unshift([x, y]);
      if (why === 'poor') break;
    }
    if (why) return false;
    build(city, 'wire', x - 2, y - 1, x + 3, y - 1);
    this.notes.push(`${city.year} ${kind}`);
    return true;
  }

  month() {
    const { city } = this;
    for (let day = 0; day < 30; day++) city.day();
    const { heat, coffee, demand } = city;
    const net = city.budget?.net ?? 0;
    if (!heat.made || heat.wanted > heat.made * 0.8)
      this.civic(city.year >= 1950 && city.coins > 15000 ? 'meeting' : 'burner', 1);
    if (city.staff > 60 && coffee.wanted > coffee.made * 0.85)
      this.civic(city.coins > 9000 ? 'espresso' : 'roaster', -1) || this.civic('roaster', -1);
    if (city.months % 2 || !city.heat.made) return;
    const many = (kind) => [...city.buildings.values()].filter((one) => one.kind === kind).length;
    const wide = 1 + Math.floor(city.staff / 2600);
    // What anybody would do who reads the Budget window: 9 percent when it's tight, and 7 when it isn't.
    const rate = net < 60 ? 9 : net > 250 ? 7 : city.tax.quarters;
    city.tax.quarters = rate;
    city.tax.trade = rate;
    if (city.souls > 500 && city.misery < 62)
      for (const id of ['icebreaker', 'chairs']) if (!city.laws.includes(id)) city.laws.push(id);
    // Pits that aren't grim enough don't pay, so that comes before anything pleasant.
    if (city.souls > 500 && city.misery < 58 && city.coins > 1500) {
      if (many('morale') < wide) this.civic('morale', 1);
      else if (many('line') < 1 + city.souls / 900) this.civic('line', 1);
    }
    if (net > 20 && city.coins > 2500)
      for (const kind of ['stokers', 'morale', 'infirmary', 'school'])
        if (city.staff > 300 && many(kind) < wide) {
          this.civic(kind, kind === 'morale' ? 1 : -1);
          break;
        }
    const dense = city.staff > 500 ? 'Dense' : '';
    // Nobody opens a new block while the last one is still empty, or spends what the next power plant will cost.
    const { zone, building } = city.land;
    const empty = [0, 0, 0, 0];
    for (let tile = 0; tile < zone.length; tile++)
      if (zone[tile] && !building[tile]) empty[zone[tile] % DENSE]++;
    if (net < 40 && city.coins < 3600 && city.staff > 300) return;
    if (demand.quarters > 25 && empty[1] < 30) this.open(`quarters${dense}`, -1);
    if (demand.torment > 25 && empty[3] < 30) this.open(`torment${dense}`, 1);
    if (demand.trade > 35 && empty[2] < 30) this.open(`trade${dense}`, city.months % 4 ? 1 : -1);
  }

  years(many) {
    for (let month = 0; month < many * 12; month++) this.month();
    return this.city;
  }
}
