// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Who goes where, and what's in their way.
//
// Nobody is followed around. Three times a month, the way to the nearest work is worked out for every tile of road at
// once, by starting at all the workplaces and spreading outward (that's Dijkstra's algorithm, from many places). Then
// each home only has to walk downhill. The same goes for the shops, and for the damned, who come in at the edge of the
// map. A busy road counts as a longer one, so next time some of them try another way.

import { FARTHEST_ROAD } from './catalog.js';
import { COUNT, SIZE, at, isOnMap, neighbors } from './land.js';

const FARTHEST = 70; // nobody drives farther than this to work
const FAR = 1e6;

/** The tile of a road that a building opens onto, or -1. */
export function doorOf({ land }, { x, y, size }) {
  for (let far = 1; far <= FARTHEST_ROAD; far++)
    for (let down = y - far; down < y + size + far; down++)
      for (let over = x - far; over < x + size + far; over++) {
        const isOnRing =
          down === y - far ||
          down === y + size + far - 1 ||
          over === x - far ||
          over === x + size + far - 1;
        if (isOnRing && isOnMap(over, down) && land.road[at(over, down)]) return at(over, down);
      }
  return -1;
}

/** Fills `city.near`: 1 where there's a road close enough to build beside. */
export function findRoadsides({ land, near }) {
  near.fill(0);
  for (let tile = 0; tile < COUNT; tile++) {
    if (!land.road[tile]) continue;
    const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
    for (
      let down = Math.max(0, y - FARTHEST_ROAD);
      down <= Math.min(SIZE - 1, y + FARTHEST_ROAD);
      down++
    )
      for (
        let over = Math.max(0, x - FARTHEST_ROAD);
        over <= Math.min(SIZE - 1, x + FARTHEST_ROAD);
        over++
      )
        near[at(over, down)] = 1;
  }
}

/** How far every tile of road is from the nearest of `goals`, and which way to go. */
export function waysTo({ land, traffic }, goals) {
  const far = new Float32Array(COUNT).fill(FAR);
  const next = new Int32Array(COUNT).fill(-1);
  // Steps cost from 1 to 6, so it's enough to keep a list for each whole number of steps.
  const shelves = [[]];
  for (const goal of goals) {
    if (goal < 0 || far[goal] === 0) continue;
    far[goal] = 0;
    shelves[0].push(goal);
  }
  for (let shelf = 0; shelf < shelves.length; shelf++)
    for (const tile of shelves[shelf] ?? []) {
      if (Math.floor(far[tile]) < shelf) continue;
      for (const [x, y] of neighbors(tile % SIZE, Math.floor(tile / SIZE))) {
        const other = at(x, y);
        if (!land.road[other]) continue;
        const cost = far[tile] + 1 + Math.min(5, (traffic[other] / 95) ** 2);
        if (cost >= far[other]) continue;
        far[other] = cost;
        next[other] = tile;
        (shelves[Math.floor(cost)] ??= []).push(other);
      }
    }
  return { far, next };
}

/** Where the outside comes in: roads that touch the edge of the map. */
export function gatesOf({ land }) {
  const gates = [];
  for (let along = 0; along < SIZE; along++)
    for (const tile of [at(along, 0), at(along, SIZE - 1), at(0, along), at(SIZE - 1, along)])
      if (land.road[tile]) gates.push(tile);
  return gates;
}

/** Which railway each station is on: { building's id: number of the railway }. */
function railwaysOf(city) {
  const { land } = city;
  const which = new Int32Array(COUNT);
  const found = new Map();
  let many = 0;
  for (const station of city.buildings.values()) {
    if (station.kind !== 'station' || !station.lit) continue;
    const starts = [...neighbors(station.x, station.y)]
      .map(([x, y]) => at(x, y))
      .filter((tile) => land.rail[tile]);
    if (!starts.length) continue;
    if (!which[starts[0]]) {
      many++;
      const queue = [starts[0]];
      which[starts[0]] = many;
      while (queue.length) {
        const tile = queue.pop();
        for (const [x, y] of neighbors(tile % SIZE, Math.floor(tile / SIZE)))
          if (land.rail[at(x, y)] && !which[at(x, y)]) {
            which[at(x, y)] = many;
            queue.push(at(x, y));
          }
      }
    }
    found.set(station.id, which[starts[0]]);
  }
  return found;
}

const WALK = 7; // to a station

export function moveEverybody(city) {
  const { traffic, buildings, services } = city;
  const fresh = new Float32Array(COUNT);
  const work = [];
  const homes = [];
  for (const building of buildings.values()) {
    building.door = doorOf(city, building);
    if (building.kind === 'trade' || building.kind === 'torment') work.push(building.door);
    if (building.kind === 'quarters') homes.push(building.door);
  }
  city.gates = gatesOf(city);
  const toWork = waysTo(city, work);
  const toHomes = waysTo(city, homes);
  const toGates = waysTo(city, city.gates);
  city.isJoined =
    homes.length + work.length === 0 ||
    work.concat(homes).some((door) => door >= 0 && toGates.far[door] < FAR);

  const railways = railwaysOf(city);
  const stations = [...railways].map(([id, railway]) => ({ ...buildings.get(id), railway }));
  const near = (building) =>
    stations.filter(
      ({ x, y }) =>
        x >= building.x - WALK &&
        y >= building.y - WALK &&
        x < building.x + building.size + WALK &&
        y < building.y + building.size + WALK,
    );
  const working = new Set();
  for (const building of buildings.values())
    if (building.kind === 'trade' || building.kind === 'torment')
      for (const { railway } of near(building)) working.add(railway);

  let riders = 0;
  let trips = 0;
  /** From a door, downhill, leaving cars behind. */
  const drive = (door, { next }, cars) => {
    const less = 1 - (services.buses[door] / 100) * 0.4;
    for (let tile = door, steps = 0; tile >= 0 && steps < 120; tile = next[tile], steps++)
      fresh[tile] += cars * less;
  };
  for (const building of buildings.values()) {
    const { kind, pop, door } = building;
    building.commute = -1;
    building.isIn = door >= 0 && toGates.far[door] < FAR;
    if (door < 0) continue;
    if (kind === 'quarters') {
      const rides = near(building).some(({ railway }) => working.has(railway));
      const far = toWork.far[door];
      if (rides || far <= FARTHEST) building.commute = rides ? Math.min(12, far) : far;
      trips += pop;
      if (rides) riders += pop * 0.6;
      if (far < FAR) drive(door, toWork, pop * 0.075 * (rides ? 0.4 : 1) * city.law.cars);
    } else if (kind === 'trade') {
      building.commute = toHomes.far[door] <= FARTHEST ? toHomes.far[door] : -1;
      if (toHomes.far[door] < FAR) drive(door, toHomes, pop * 0.07 * city.law.cars);
    } else if (kind === 'torment' && building.isIn) drive(door, toGates, 0.4 + pop * 0.004);
  }
  let busy = 0;
  for (let tile = 0; tile < COUNT; tile++) {
    traffic[tile] = Math.min(255, traffic[tile] * 0.55 + fresh[tile] * 0.45);
    if (traffic[tile] > 110) busy++;
  }
  city.jams = busy;
  city.riders = trips ? riders / trips : 0;
}
