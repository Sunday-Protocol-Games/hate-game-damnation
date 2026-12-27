// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Hellfire and coffee. Both are the same kind of thing: they start somewhere, they spread through whatever's
// connected, and whoever is nearest is served first. When there isn't enough, the far end goes without.

import { PIPE_REACH, catalog } from './catalog.js';
import { COUNT, SIZE, at, isOnMap, neighbors } from './land.js';

const spot = (tile) => [tile % SIZE, Math.floor(tile / SIZE)];

/** How much hellfire a building makes this month. */
export function heatFrom(city, building) {
  const { heat, perSoul, least, most } = catalog[building.kind] ?? {};
  if (!perSoul) return (heat ?? 0) * (building.frozen ? 0 : 1);
  let souls = 0;
  for (const other of city.buildings.values())
    if (
      other.kind === 'torment' &&
      Math.abs(other.x - building.x) < 13 &&
      Math.abs(other.y - building.y) < 13
    )
      souls += other.pop;
  return Math.min(most, least + souls * perSoul);
}

export function burnedBy(city, { kind, pop }) {
  if (catalog[kind]) return catalog[kind].burns ?? 0;
  return pop * { quarters: 0.02, trade: 0.05, torment: 0.012 }[kind] * city.law.heat + 0.2;
}

export function drunkBy(city, { kind, pop }) {
  if (catalog[kind]) return catalog[kind].drinks ?? 0;
  return pop * { quarters: 0.25, trade: 0.3, torment: 0.01 }[kind] * city.law.cups;
}

/** Fills `city.hot`, and tells each building whether it's `lit`. */
export function spreadHeat(city) {
  const { land, hot } = city;
  hot.fill(0);
  const wasSeen = new Uint8Array(COUNT);
  const served = new Set();
  let made = 0;
  let wanted = 0;
  for (const building of city.buildings.values()) {
    building.lit = false;
    if (!heatFrom(city, building)) wanted += burnedBy(city, building);
  }
  const carries = (tile) => land.building[tile] || land.wire[tile] || land.zone[tile];
  for (const start of city.buildings.values()) {
    if (!heatFrom(city, start) || wasSeen[at(start.x, start.y)]) continue;
    // First everything that's connected, nearest first; then the heat is dealt out in that order.
    const queue = [at(start.x, start.y)];
    wasSeen[queue[0]] = 1;
    let supply = 0;
    for (let next = 0; next < queue.length; next++) {
      const tile = queue[next];
      const id = land.building[tile];
      const building = id && city.buildings.get(id);
      if (building && at(building.x, building.y) === tile) supply += heatFrom(city, building);
      for (const [x, y] of neighbors(...spot(tile))) {
        const other = at(x, y);
        if (wasSeen[other] || !carries(other)) continue;
        wasSeen[other] = 1;
        queue.push(other);
      }
    }
    made += supply;
    for (const tile of queue) {
      if (supply <= 0) break;
      const id = land.building[tile];
      hot[tile] = 1;
      if (!id || served.has(id)) continue;
      served.add(id);
      const building = city.buildings.get(id);
      if (!heatFrom(city, building)) supply -= burnedBy(city, building);
      building.lit = supply >= 0 && !building.frozen;
    }
  }
  city.heat = { made, wanted };
}

/** Fills `city.wet`, for wherever a pipe with coffee in it is near enough, and tells each building if it's `awake`. */
export function spreadCoffee(city) {
  const { land, wet } = city;
  wet.fill(0);
  const wasSeen = new Uint8Array(COUNT);
  const served = new Set();
  let made = 0;
  let wanted = 0;
  for (const building of city.buildings.values()) {
    building.awake = false;
    wanted += drunkBy(city, building);
  }
  for (const start of city.buildings.values()) {
    if (!catalog[start.kind]?.cups || !start.lit) continue;
    const queue = [];
    const add = (x, y) => {
      const tile = at(x, y);
      if (!isOnMap(x, y) || wasSeen[tile] || !land.pipe[tile]) return;
      wasSeen[tile] = 1;
      queue.push(tile);
    };
    for (let y = start.y - 1; y <= start.y + start.size; y++)
      for (let x = start.x - 1; x <= start.x + start.size; x++) add(x, y);
    if (!queue.length) continue;
    let supply = 0;
    const sources = new Set();
    for (let next = 0; next < queue.length; next++) {
      const [x, y] = spot(queue[next]);
      for (const [nx, ny] of neighbors(x, y)) add(nx, ny);
      for (let down = y - 1; down <= y + 1; down++)
        for (let over = x - 1; over <= x + 1; over++) {
          const building = isOnMap(over, down) && city.buildings.get(land.building[at(over, down)]);
          if (
            !building ||
            sources.has(building.id) ||
            !catalog[building.kind]?.cups ||
            !building.lit
          )
            continue;
          sources.add(building.id);
          supply += catalog[building.kind].cups;
        }
    }
    made += supply;
    for (const pipe of queue) {
      if (supply <= 0) break;
      const [x, y] = spot(pipe);
      for (let down = y - PIPE_REACH; down <= y + PIPE_REACH; down++)
        for (let over = x - PIPE_REACH; over <= x + PIPE_REACH; over++) {
          if (!isOnMap(over, down)) continue;
          const tile = at(over, down);
          wet[tile] = 1;
          const id = land.building[tile];
          if (!id || served.has(id)) continue;
          served.add(id);
          const building = city.buildings.get(id);
          supply -= drunkBy(city, building);
          building.awake = supply >= 0;
        }
    }
  }
  city.coffee = { made, wanted };
}
