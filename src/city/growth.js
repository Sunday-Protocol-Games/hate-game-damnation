// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// How a zone turns into a city. Nobody builds these: they come by themselves, if they're wanted, if there's hellfire
// and a road, and if it's nice there; or, in the case of a pit, if it isn't.

import { SOULS_PER_KEEPER, WORKERS, catalog, lots } from './catalog.js';
import { COUNT, DENSE, SIZE, at, isOnMap } from './land.js';
import { scatter } from './dice.js';
import { under } from './fields.js';

const NAMES = ['', 'quarters', 'trade', 'torment'];
const between = (low, value, high) => Math.max(low, Math.min(high, value));

/** What's wanted, from -100 to 100. The three bars at the top of the screen show this. */
export function weighDemand(city) {
  const { staff, jobs, souls, tax, queue, law } = city;
  const { shops, pits } = city.census;
  const workers = staff * WORKERS;
  const taxed = (rate) => (7 - rate) * 7;
  const hands = jobs ? workers / jobs : 1; // how many there are for each job
  const customers = workers * 0.42 + souls * 0.012 + 14;
  city.demand = {
    quarters: between(
      -100,
      ((jobs * 1.03 + 46 - workers) / (workers * 0.1 + 34)) * 55 +
        taxed(tax.quarters) +
        (city.comfort - 50) * 0.4 +
        law.demand.quarters,
      100,
    ),
    trade: between(
      -100,
      ((customers - shops) / (shops * 0.14 + 16)) * 55 +
        taxed(tax.trade) +
        law.demand.trade -
        Math.max(0, 0.75 - hands) * 90,
      100,
    ),
    torment: between(
      -100,
      (queue / (pits * 0.035 + 26)) * 60 -
        12 -
        Math.max(0, 0.82 - hands) * 160 +
        law.demand.torment,
      100,
    ),
  };
}

/** Counts everybody. */
export function takeCensus(city) {
  const census = { staff: 0, shops: 0, pits: 0, misery: 0, comfort: 0, empty: 0, hope: 0 };
  for (const { kind, pop, misery, comfort, isEmpty, hope } of city.buildings.values()) {
    if (isEmpty) census.empty++;
    if (kind === 'quarters') {
      census.staff += pop;
      census.comfort += pop * comfort;
    } else if (kind === 'trade') census.shops += pop;
    else if (kind === 'torment' || kind === 'tower') {
      census.pits += pop;
      census.misery += pop * misery;
      census.hope += pop * hope;
    }
  }
  city.census = census;
  city.staff = Math.round(census.staff);
  city.souls = Math.round(census.pits);
  city.jobs = Math.round(census.shops + census.pits / SOULS_PER_KEEPER);
  city.misery = census.pits ? census.misery / census.pits : 0;
  city.hope = census.pits ? census.hope / census.pits : 0;
  city.comfort = census.staff ? census.comfort / census.staff : 50;
}

/** One day's worth: a thirtieth of the tiles, scattered, so that a month goes over the whole map. */
export function grow(city, day) {
  const { land } = city;
  for (let tile = 0; tile < COUNT; tile++) {
    const zone = land.zone[tile] % DENSE;
    if (!zone) continue;
    const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
    if (Math.floor(scatter(x, y, 5) * 30) !== day) continue;
    const id = land.building[tile];
    if (!id) settle(city, x, y, tile, NAMES[zone]);
    else {
      const building = city.buildings.get(id);
      if (building.x === x && building.y === y) live(city, building);
    }
  }
}

const isDense = (land, tile) => land.zone[tile] > DENSE;

/** An empty lot. Perhaps somebody comes. */
function settle(city, x, y, tile, kind) {
  const { land, dice, near, hot, wet, demand } = city;
  if (
    !near[tile] ||
    !hot[tile] ||
    land.rubble[tile] ||
    land.frost[tile] ||
    land.road[tile] ||
    land.rail[tile]
  )
    return;
  const wanted = demand[kind];
  if (wanted <= 0) return;
  const looks = kind === 'torment' ? 0.75 + city.grim[tile] / 300 : 0.35 + city.value[tile] / 130;
  if (!dice.chance((wanted / 100) * 0.62 * looks)) return;
  let size = 1;
  if (isDense(land, tile)) {
    if (
      wanted > 30 &&
      wet[tile] &&
      city.staff > 900 &&
      dice.chance(0.5) &&
      isClear(city, x, y, 3, land.zone[tile])
    )
      size = 3;
    else if (dice.chance(0.75) && isClear(city, x, y, 2, land.zone[tile])) size = 2;
  }
  if (land.range(x, y, size) > 1) return;
  const building = city.place({ kind, x, y, size });
  building.pop = Math.max(1, Math.round(lots[kind][size][0] * 0.3));
  if (kind === 'torment') takeIn(city, building, building.pop, true);
}

/** Whether a square is all in the same zone, with nothing on it but lots that are smaller. */
function isClear(city, x, y, size, zone, ours = null) {
  const { land } = city;
  for (let down = y; down < y + size; down++)
    for (let over = x; over < x + size; over++) {
      if (!isOnMap(over, down)) return false;
      const tile = at(over, down);
      if (
        land.zone[tile] !== zone ||
        land.rubble[tile] ||
        land.road[tile] ||
        land.rail[tile] ||
        land.lava[tile] ||
        land.frost[tile]
      )
        return false;
      const id = land.building[tile];
      if (!id) continue;
      if (!ours) return false;
      const other = city.buildings.get(id);
      if (
        other.size >= size ||
        other.x < x ||
        other.y < y ||
        other.x + other.size > x + size ||
        other.y + other.size > y + size
      )
        return false;
      ours.add(id);
    }
  return land.range(x, y, size) <= 1;
}

/** Souls only come from the queue at the gate, and go back to it. */
function takeIn(city, building, many, isNew = false) {
  const taken = Math.min(many, city.queue);
  city.queue -= taken;
  building.pop = isNew ? Math.max(1, taken) : building.pop + taken;
}

/** A month in the life of a lot. */
function live(city, building) {
  const { dice, demand, law } = city;
  const { kind, size } = building;
  const wanted = demand[kind];
  building.age++;
  const grim = under(city.grim, building);
  const value = under(city.value, building);
  const reaches = kind === 'torment' ? building.isIn : building.commute >= 0;
  const [, middling, most] = lots[kind][size];
  let mark; // out of 100
  if (kind === 'quarters') {
    const { schooling, health } = city.services;
    building.comfort = between(
      0,
      24 +
        value * 0.36 +
        under(schooling, building) * 0.05 +
        under(health, building) * 0.06 +
        (building.awake ? 7 : -7) +
        (building.commute > 0 ? 10 - building.commute * 0.35 : -25) +
        law.comfort -
        (city.tax.quarters - 7) * 1.6,
      100,
    );
    mark = building.comfort;
  } else if (kind === 'trade') {
    building.comfort = between(
      0,
      28 +
        value * 0.32 +
        (building.awake ? 8 : -5) +
        (building.commute >= 0 ? 8 : -25) +
        under(city.services.learning, building) * 0.12,
      100,
    );
    mark = building.comfort;
  } else {
    const gloom = Math.min(100, under(city.services.gloom, building) + law.gloom);
    const kept = city.jobs ? between(0.4, (city.staff * WORKERS) / city.jobs, 1) : 1;
    building.misery = between(
      0,
      (34 + grim * 0.34 + law.misery + (size - 1) * 3) * (0.55 + kept * 0.45) - building.hope * 0.3,
      100,
    );
    // Hope comes of a crowd that isn't unhappy enough, with nobody there to talk it out of it.
    building.hope = between(
      0,
      building.hope + 3 + size * 1.6 + (58 - building.misery) * 0.12 - gloom * 0.13,
      100,
    );
    mark = building.misery;
  }
  const fails = !building.lit || !reaches || building.frozen;
  building.trouble = fails ? building.trouble + 1 : Math.max(0, building.trouble - 2);
  if (building.trouble > 3) return leave(city, building, 0.78);

  if (building.isEmpty) {
    if (wanted > 5 && !fails) {
      building.isEmpty = false;
      building.age = 0;
      building.pop = 1;
    } else if (building.age > 14 && dice.chance(0.25)) city.remove(building.id);
    return undefined;
  }
  if (mark < (kind === 'torment' ? 12 : 22) || wanted < -55) return leave(city, building, 0.93);

  // It's as good as the neighborhood: that decides which of the three grades it can be.
  const step =
    mark > (kind === 'torment' ? 66 : 64) ? 2 : mark > (kind === 'torment' ? 46 : 45) ? 1 : 0;
  const best = building.awake || kind === 'torment' ? step : Math.min(1, step);
  if (
    best > building.grade &&
    building.pop > lots[kind][size][building.grade] * 0.7 &&
    dice.chance(0.3)
  )
    building.grade++;
  else if (best < building.grade && dice.chance(0.12)) building.grade--;
  const room = lots[kind][size][building.grade] - building.pop;
  if (room > 0 && wanted > 0 && !fails) {
    const more = Math.max(1, Math.round(room * (0.1 + (0.32 * wanted) / 100)));
    if (kind === 'torment') takeIn(city, building, more);
    else building.pop += more;
  } else if (room < 0) {
    const fewer = Math.ceil(-room * 0.3);
    building.pop -= fewer;
    if (kind === 'torment') city.queue += fewer;
  }

  // A crowded lot in a dense zone makes room for something larger.
  const { land } = city;
  const zone = land.zone[at(building.x, building.y)];
  const isFull =
    building.pop >= (size === 1 ? middling : most) * 0.66 ||
    building.pop >= lots[kind][size][building.grade] * 0.9;
  if (
    size < 3 &&
    zone > DENSE &&
    wanted > 12 &&
    isFull &&
    (size === 1 || building.awake || kind === 'torment') &&
    dice.chance(0.1 + wanted / 400)
  )
    join(city, building, zone);
  return undefined;
}

function leave(city, building, keeps) {
  const stay = Math.floor(building.pop * keeps);
  if (building.kind === 'torment') city.queue += building.pop - stay;
  building.pop = stay;
  if (stay < 2 && !building.isEmpty) {
    building.isEmpty = true;
    building.pop = 0;
    building.age = 0;
    building.grade = 0;
    city.tell('empty', building);
  }
}

/** Looks for a larger square around it, takes everything there down, and moves everybody in. */
function join(city, { x, y, size, kind }, zone) {
  const large = size + 1;
  for (let shift = 0; shift < large * large; shift++) {
    const left = x - (shift % large);
    const top = y - Math.floor(shift / large);
    if (left < 0 || top < 0) continue;
    const ours = new Set();
    if (!isClear(city, left, top, large, zone, ours)) continue;
    const old = [...ours].map((id) => city.buildings.get(id));
    if (large === 3 && old.length > 5) continue;
    const pop = old.reduce((sum, one) => sum + one.pop, 0);
    const hope = Math.max(0, ...old.map((one) => one.hope)) * 0.5;
    for (const one of old) city.remove(one.id, true);
    const building = city.place({ kind, x: left, y: top, size: large });
    Object.assign(building, { pop: Math.max(pop, Math.round(lots[kind][large][0] * 0.4)), hope });
    if (kind === 'torment') city.queue = Math.max(0, city.queue - (building.pop - pop));
    city.isStale = true;
    return;
  }
}

/** Souls for a building that isn't in a zone: the Tower. */
export function fillTowers(city) {
  for (const building of city.buildings.values()) {
    const holds = catalog[building.kind]?.holds;
    if (!holds || !building.isIn) continue;
    building.misery = 88;
    const more = Math.min(city.queue, Math.ceil((holds - building.pop) * 0.05));
    building.pop += more;
    city.queue -= more;
  }
}
