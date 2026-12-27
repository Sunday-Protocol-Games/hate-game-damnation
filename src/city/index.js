// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The city: everything there is to know about it, and what a day does to it. It has never heard of a screen. What
// happens is told as a list of events, which the window, the newspaper and the tests read.

import { START, TERMS, catalog } from './catalog.js';
import { COUNT, LAYERS, Land, SIZE, at } from './land.js';
import { Dice } from './dice.js';
import { survey } from './fields.js';
import { fillTowers, grow, takeCensus, weighDemand } from './growth.js';
import { sumOf } from './laws.js';
import { moveCourse, settleUp } from './money.js';
import { spreadCoffee, spreadHeat } from './pipes.js';
import { sight, watch } from './sightings.js';
import { makeLand } from './terrain.js';
import { findRoadsides, moveEverybody } from './traffic.js';
import { goOn, troubles } from './trouble.js';

export const DAYS = 30;
const SERVICES = ['warmth', 'gloom', 'schooling', 'learning', 'health', 'buses'];

/** What's written into a saved game, besides the land and the buildings. The rest is worked out again. */
const KEPT =
  'name days coins spent queue released tax funding laws loans course courses holding album missed honors earned lastYear monthsBroke history hasDisasters termsName signs angel audit goals told scenario verdict isEarly'.split(
    ' ',
  );

export class City {
  constructor({
    name = 'New Perdition',
    seed = 1,
    terms = 'easy',
    land,
    start = START,
    ...shape
  } = {}) {
    this.name = name;
    this.dice = new Dice(seed * 7919 + 13);
    this.land = land ?? makeLand({ seed, ...shape });
    this.termsName = terms;
    this.coins = TERMS[terms].coins;
    this.loans = TERMS[terms].debt
      ? Array.from({ length: TERMS[terms].debt / 5000 }, () => ({ rate: 4, year: start }))
      : [];
    this.days = (start - START) * 12 * DAYS;
    this.spent = 0;
    this.queue = 40;
    this.released = 0;
    this.tax = { quarters: 7, trade: 7 };
    this.funding = {
      warmth: 100,
      gloom: 100,
      schooling: 100,
      learning: 100,
      health: 100,
      roads: 100,
    };
    this.laws = [];
    this.course = 1;
    this.courses = [1];
    this.holding = 0;
    this.album = [];
    this.missed = 0;
    this.honors = []; // earned, and not built yet
    this.earned = []; // ever
    this.lastYear = [];
    this.monthsBroke = 0;
    this.history = [];
    this.hasDisasters = true;
    this.signs = [];
    this.isEarly = false; // whether everything's been invented already
    this.goals = [];
    this.told = []; // the once-only news that's been told
    this.scenario = null;
    this.verdict = null;
    this.angel = null;
    this.audit = null;
    this.sighting = null;
    this.buildings = new Map();
    this.free = [];
    this.last = 0;
    this.#prepare();
    if (!land) this.#openRoad();
    this.takeStock();
  }

  #prepare() {
    this.hot = new Uint8Array(COUNT);
    this.wet = new Uint8Array(COUNT);
    this.near = new Uint8Array(COUNT);
    this.traffic = new Float32Array(COUNT);
    this.grim = new Float32Array(COUNT);
    this.value = new Float32Array(COUNT).fill(60);
    this.services = Object.fromEntries(SERVICES.map((name) => [name, new Float32Array(COUNT)]));
    this.events = [];
    this.gates = [];
    this.isStale = false;
    this.isCold = false;
    this.jams = 0;
    this.riders = 0;
    this.heat = { made: 0, wanted: 0 };
    this.coffee = { made: 0, wanted: 0 };
    this.budget = null;
  }

  /** The road that everybody comes in by. It was here before anybody asked for it. */
  #openRoad() {
    const { land } = this;
    let best = null;
    for (let y = 12; y < SIZE - 12; y++) {
      let long = 0;
      while (long < 16 && !land.lava[at(long, y)] && land.range(long, y) <= 1) long++;
      const near = long * 10 - Math.abs(y - SIZE / 2);
      if (!best || near > best.near) best = { y, near, long };
    }
    for (let x = 0; x < Math.min(9, Math.max(3, best.long)); x++) {
      land.road[at(x, best.y)] = 1;
      land.tree[at(x, best.y)] = 0;
    }
    this.start = [Math.min(8, Math.max(2, best.long - 1)), best.y];
  }

  get terms() {
    return TERMS[this.termsName];
  }

  get law() {
    return sumOf(this.laws);
  }

  /** Whether something can be had yet. */
  has(kind) {
    return this.isEarly || catalog[kind].from <= this.year;
  }

  get months() {
    return Math.floor(this.days / DAYS);
  }

  get year() {
    return START + Math.floor(this.months / 12);
  }

  get month() {
    return this.months % 12;
  }

  get people() {
    return this.staff + this.souls;
  }

  tell(name, more = {}) {
    // A building has a number for an id, and only a creature's is a name.
    const id = typeof more.id === 'string' ? more.id : undefined;
    const { x, y, kind, coins, size } = more;
    this.events.push({ name, id, x, y, kind, coins, size, days: this.days });
  }

  takeEvents() {
    return this.events.splice(0);
  }

  sight(id, x, y) {
    sight(this, id, x, y);
  }

  place({ kind, x, y, size = catalog[kind]?.size ?? 1 }) {
    const id = this.free.pop() ?? ++this.last;
    const building = {
      id,
      kind,
      x,
      y,
      size,
      pop: 0,
      grade: 0,
      age: 0,
      trouble: 0,
      hope: 0,
      misery: 40,
      comfort: 50,
      commute: 0,
      isIn: true,
      lit: true,
      awake: false,
      frozen: false,
      isEmpty: false,
      sings: 0,
      look: this.dice.below(1000),
    };
    this.putBack(building);
    return building;
  }

  putBack(building) {
    const { x, y, size, id } = building;
    for (let down = y; down < y + size; down++)
      for (let over = x; over < x + size; over++) if (this.land.building[at(over, down)]) return;
    this.free = this.free.filter((one) => one !== id);
    this.buildings.set(id, building);
    for (let down = y; down < y + size; down++)
      for (let over = x; over < x + size; over++) this.land.building[at(over, down)] = id;
  }

  /** Whoever was in it goes back to the gate, unless they've been moved already. */
  remove(id, isMoved = false) {
    const building = this.buildings.get(id);
    this.buildings.delete(id);
    this.free.push(id);
    const { x, y, size, kind, pop } = building;
    for (let down = y; down < y + size; down++)
      for (let over = x; over < x + size; over++) this.land.building[at(over, down)] = 0;
    if (!isMoved && (kind === 'torment' || kind === 'tower')) this.queue += pop;
    if (catalog[kind]?.group === 'honor') this.honors.push(kind);
    this.isStale = true;
    return building;
  }

  /** After something has been built, so that nobody has to wait a month for the lights to go on. */
  takeStock() {
    findRoadsides(this);
    spreadHeat(this);
    spreadCoffee(this);
    takeCensus(this);
    weighDemand(this);
    this.isStale = false;
  }

  day() {
    const day = this.days % DAYS;
    this.days++;
    if (this.isStale) this.takeStock();
    if (day === 0) this.#month();
    if (day % 10 === 4) moveEverybody(this);
    if (day % 10 === 7) survey(this);
    if (day % 10 === 9) this.takeStock();
    grow(this, day);
    goOn(this);
    watch(this);
  }

  #month() {
    settleUp(this);
    moveCourse(this);
    troubles(this);
    fillTowers(this);
    this.#arrive();
    for (const [kind, { staff, souls, group }] of Object.entries(catalog))
      if (
        group === 'honor' &&
        !this.earned.includes(kind) &&
        this.staff >= (staff ?? 0) &&
        this.souls >= (souls ?? 0)
      ) {
        this.earned.push(kind);
        this.honors.push(kind);
        this.tell('honor', { kind });
      }
    if (this.months % 3 === 1)
      this.history.push([
        this.staff,
        this.souls,
        Math.round(this.coins),
        Math.round(this.misery),
        Math.round(this.comfort),
        this.jams,
        Math.round(this.hope),
      ]);
  }

  /** Buses, from Central. A district with a reputation gets more of them. */
  #arrive() {
    if (!this.gates.length) return;
    const room = 260 + this.souls * 0.25;
    const coming = 34 + (this.year - START) * 0.8 + this.souls * 0.0135 * (this.misery / 60);
    if (this.queue < room) this.queue += Math.round(Math.min(coming, room - this.queue));
  }

  /** Everything, as plain values that JSON can hold. */
  save() {
    const land = { heights: pack(this.land.heights) };
    for (const layer of Object.keys(LAYERS))
      if (layer !== 'building') land[layer] = pack(this.land[layer]);
    const buildings = [...this.buildings.values()].map(({ id, ...rest }) =>
      FIELDS.map((field) =>
        field === 'id'
          ? id
          : typeof rest[field] === 'boolean'
            ? Number(rest[field])
            : typeof rest[field] === 'number'
              ? Math.round(rest[field] * 10) / 10
              : rest[field],
      ),
    );
    return {
      version: 1,
      size: SIZE,
      dice: this.dice.seed,
      last: this.last,
      land,
      buildings,
      ...Object.fromEntries(KEPT.map((key) => [key, this[key]])),
    };
  }

  static load(saved) {
    if (saved?.version !== 1 || saved.size !== SIZE)
      throw new Error('This is not a city that this game knows how to open.');
    const land = new Land();
    unpack(saved.land.heights, land.heights);
    for (const layer of Object.keys(LAYERS))
      if (layer !== 'building') unpack(saved.land[layer], land[layer]);
    const city = new City({ land, terms: saved.termsName });
    for (const key of KEPT) if (key in saved) city[key] = structuredClone(saved[key]);
    city.dice.seed = saved.dice;
    for (const values of saved.buildings) {
      const building = Object.fromEntries(
        FIELDS.map((field, index) => [
          field,
          BOOLEANS.includes(field) ? Boolean(values[index]) : values[index],
        ]),
      );
      city.putBack(building);
    }
    city.last = saved.last;
    city.free = Array.from({ length: city.last }, (_, index) => index + 1).filter(
      (id) => !city.buildings.has(id),
    );
    for (let turn = 0; turn < 3; turn++) {
      city.takeStock();
      moveEverybody(city);
      survey(city);
    }
    city.takeStock();
    return city;
  }
}

const FIELDS =
  'id kind x y size pop grade age trouble hope misery comfort frozen isEmpty sings look'.split(' ');
const BOOLEANS = ['frozen', 'isEmpty'];

/** A layer is mostly the same number over and over: "0*812,1*4,…". */
export function pack(list) {
  const parts = [];
  for (let start = 0; start < list.length;) {
    let end = start;
    while (end < list.length && list[end] === list[start]) end++;
    parts.push(end - start > 1 ? `${list[start]}*${end - start}` : `${list[start]}`);
    start = end;
  }
  return parts.join(',');
}

export function unpack(text, list) {
  let next = 0;
  for (const part of text.split(',')) {
    const [value, many = 1] = part.split('*').map(Number);
    list.fill(value, next, next + many);
    next += many;
  }
  return list;
}
