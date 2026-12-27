// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Everything that the Commissioner can do to the land. A tool never does anything by itself: it makes a plan, with what
// it would change and what it costs. The screen shows the plan while the mouse is still down, and `carryOut` does it.
//
// A plan is { changes, corners, places, removes, cost, tiles, why }. If there's a `why`, it can't be done, and that's
// the reason: one of the words in content/reasons.js.

import { catalog, prices } from './catalog.js';
import { CORNERS, DENSE, SHORE, SIZE, ZONES, at, isOnMap, neighbors } from './land.js';

const empty = () => ({
  changes: [],
  corners: [],
  places: [],
  removes: [],
  cost: 0,
  tiles: [],
  why: null,
});

export const tools = {
  quarters: { drag: 'area', plan: zoning('quarters') },
  quartersDense: { drag: 'area', plan: zoning('quarters', true) },
  trade: { drag: 'area', plan: zoning('trade') },
  tradeDense: { drag: 'area', plan: zoning('trade', true) },
  torment: { drag: 'area', plan: zoning('torment') },
  tormentDense: { drag: 'area', plan: zoning('torment', true) },
  dezone: { drag: 'area', plan: dezone },
  road: { drag: 'line', plan: laying('road') },
  rail: { drag: 'line', plan: laying('rail') },
  wire: { drag: 'line', plan: laying('wire') },
  pipe: { drag: 'line', plan: laying('pipe') },
  unpipe: { drag: 'area', plan: unpipe },
  clear: { drag: 'area', plan: clear },
  tree: { drag: 'area', plan: plant },
  raise: { drag: 'point', plan: (city, x, y) => shape(city, x, y, x, y, 1) },
  lower: { drag: 'point', plan: (city, x, y) => shape(city, x, y, x, y, -1) },
  level: { drag: 'area', plan: level },
  lava: { drag: 'point', plan: pour },
  sign: { drag: 'point', plan: () => empty() },
};
for (const [kind, { size }] of Object.entries(catalog))
  tools[kind] = {
    drag: 'point',
    size,
    plan: (city, x, y, x1 = x, y1 = y) => put(city, kind, x1, y1),
  };

/** What would happen if this tool were dragged from one tile to another. */
export function planFor(city, tool, x0, y0, x1 = x0, y1 = y0) {
  const plan = tools[tool].plan(city, x0, y0, x1, y1);
  if (!plan.why && plan.cost > 0 && plan.cost > city.coins) plan.why = 'poor';
  if (!plan.why && !plan.tiles.length && tool !== 'sign') plan.why = 'nothing';
  return plan;
}

function* area(x0, y0, x1, y1) {
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++)
      if (isOnMap(x, y)) yield [x, y, at(x, y)];
}

/** A line with one corner in it, the long way first. */
export function line(x0, y0, x1, y1) {
  const tiles = [[x0, y0]];
  let [x, y] = [x0, y0];
  const goAcross = () => {
    while (x !== x1) tiles.push([(x += Math.sign(x1 - x)), y]);
  };
  const goDown = () => {
    while (y !== y1) tiles.push([x, (y += Math.sign(y1 - y))]);
  };
  if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) {
    goAcross();
    goDown();
  } else {
    goDown();
    goAcross();
  }
  return tiles;
}

function zoning(name, isDense = false) {
  const zone = ZONES[name] + (isDense ? DENSE : 0);
  return ({ land }, ...corners) => {
    const plan = empty();
    for (const [x, y, tile] of area(...corners)) {
      if (
        land.lava[tile] ||
        land.road[tile] ||
        land.rail[tile] ||
        land.building[tile] ||
        land.zone[tile] === zone
      )
        continue;
      plan.tiles.push([x, y]);
      plan.changes.push(['zone', tile, zone]);
      plan.cost += isDense ? prices.dense : prices.zone;
      if (land.tree[tile]) plan.changes.push(['tree', tile, 0]);
      if (land.rubble[tile]) plan.changes.push(['rubble', tile, 0]);
    }
    return plan;
  };
}

function dezone({ land }, ...corners) {
  const plan = empty();
  for (const [x, y, tile] of area(...corners)) {
    if (!land.zone[tile] || land.building[tile]) continue;
    plan.tiles.push([x, y]);
    plan.changes.push(['zone', tile, 0]);
    plan.cost += prices.dezone;
  }
  return plan;
}

function laying(layer) {
  return ({ land }, ...ends) => {
    const plan = empty();
    for (const [x, y] of line(...ends)) {
      const tile = at(x, y);
      const isUnder = layer === 'pipe';
      if (!isUnder && land.building[tile]) {
        if (layer === 'wire') continue; // a building passes the heat on by itself
        plan.why = plan.tiles.length ? null : 'taken';
        break;
      }
      plan.tiles.push([x, y]);
      if (land[layer][tile]) continue;
      plan.changes.push([layer, tile, 1]);
      plan.cost += (land.lava[tile] && prices[`${layer}OverLava`]) || prices[layer];
      if (isUnder) continue;
      if (land.tree[tile]) plan.changes.push(['tree', tile, 0]);
      if (land.rubble[tile]) plan.changes.push(['rubble', tile, 0]);
      if (land.zone[tile] && layer !== 'wire') plan.changes.push(['zone', tile, 0]);
    }
    return plan;
  };
}

function unpipe({ land }, ...corners) {
  const plan = empty();
  for (const [x, y, tile] of area(...corners)) {
    if (!land.pipe[tile]) continue;
    plan.tiles.push([x, y]);
    plan.changes.push(['pipe', tile, 0]);
    plan.cost += prices.clear;
  }
  return plan;
}

function clear(city, ...corners) {
  const { land } = city;
  const plan = empty();
  const gone = new Set();
  for (const [x, y, tile] of area(...corners)) {
    const id = land.building[tile];
    let does = 0;
    if (id && !gone.has(id)) {
      gone.add(id);
      plan.removes.push(id);
      does = catalog[city.buildings.get(id).kind]?.size ?? 1;
    }
    if (!id)
      for (const layer of ['tree', 'road', 'rail', 'wire', 'rubble'])
        if (land[layer][tile]) {
          plan.changes.push([layer, tile, 0]);
          does = 1;
        }
    if (does || id) plan.tiles.push([x, y]);
    plan.cost += does * prices.clear;
  }
  return plan;
}

function plant({ land }, ...corners) {
  const plan = empty();
  for (const [x, y, tile] of area(...corners)) {
    if (
      land.lava[tile] ||
      land.building[tile] ||
      land.road[tile] ||
      land.rail[tile] ||
      land.zone[tile] ||
      land.tree[tile] >= 3
    )
      continue;
    plan.tiles.push([x, y]);
    plan.changes.push(['tree', tile, land.tree[tile] + 1]);
    plan.cost += prices.tree;
  }
  return plan;
}

/** Up or down by one: the whole tile, so its lowest corners come up first, and its highest go down first. */
function shape(city, x, y, x1, y1, step) {
  const corners = city.land.corners(x, y);
  const goal = step > 0 ? Math.min(...corners) + 1 : Math.max(...corners) - 1;
  return move(city, x, y, x1, y1, (height) =>
    step > 0 ? Math.max(height, goal) : Math.min(height, goal),
  );
}

function level(city, x0, y0, x1, y1) {
  const goal = city.land.corner(x0, y0);
  return move(
    city,
    Math.min(x0, x1),
    Math.min(y0, y1),
    Math.max(x0, x1),
    Math.max(y0, y1),
    () => goal,
  );
}

/** Tries it on the land, sees what has moved, and puts it back. */
function move({ land }, x0, y0, x1, y1, goalFor) {
  const plan = empty();
  const before = land.heights.slice();
  for (let y = y0; y <= y1 + 1; y++)
    for (let x = x0; x <= x1 + 1; x++) land.setCorner(x, y, goalFor(land.corner(x, y)));
  const touched = new Set();
  for (let number = 0; number < before.length; number++) {
    if (land.heights[number] === before[number]) continue;
    plan.corners.push([number, land.heights[number]]);
    const [cx, cy] = [number % CORNERS, Math.floor(number / CORNERS)];
    for (const [x, y] of [
      [cx, cy],
      [cx - 1, cy],
      [cx, cy - 1],
      [cx - 1, cy - 1],
    ])
      if (isOnMap(x, y)) touched.add(at(x, y));
    plan.cost += (prices.land * Math.abs(land.heights[number] - before[number])) / 2;
  }
  plan.cost = Math.ceil(plan.cost);
  for (const tile of touched) {
    const [x, y] = [tile % SIZE, Math.floor(tile / SIZE)];
    if (land.building[tile]) plan.why = 'undermined';
    if (land.lava[tile] && land.top(x, y) > SHORE) plan.changes.push(['lava', tile, 0]);
    plan.tiles.push([x, y]);
  }
  land.heights.set(before);
  return plan;
}

function pour(city, x, y) {
  const { land } = city;
  const tile = at(x, y);
  if (land.building[tile] || land.road[tile] || land.rail[tile])
    return { ...empty(), why: 'taken' };
  const plan = move(city, x, y, x, y, () => SHORE);
  if (land.lava[tile]) return plan;
  plan.tiles.push([x, y]);
  plan.changes.push(['lava', tile, 1], ['tree', tile, 0], ['zone', tile, 0], ['rubble', tile, 0]);
  plan.cost += 80;
  return plan;
}

function put(city, kind, x, y) {
  const { land } = city;
  const { size, cost, from, needs, group } = catalog[kind];
  const plan = empty();
  plan.cost = cost;
  // It's held by its middle.
  const left = x - Math.floor((size - 1) / 2);
  const top = y - Math.floor((size - 1) / 2);
  for (let down = top; down < top + size; down++)
    for (let over = left; over < left + size; over++) {
      if (!isOnMap(over, down)) {
        plan.why = 'edge';
        continue;
      }
      const tile = at(over, down);
      plan.tiles.push([over, down]);
      if (land.building[tile] || land.road[tile] || land.rail[tile]) plan.why ??= 'taken';
      if (land.lava[tile]) plan.why ??= 'lava';
      for (const layer of ['tree', 'zone', 'rubble', 'wire'])
        if (land[layer][tile]) plan.changes.push([layer, tile, 0]);
    }
  if (!plan.why && land.range(left, top, size) > 1) plan.why = 'steep';
  if (
    !plan.why &&
    needs === 'lava' &&
    !plan.tiles.some(([ox, oy]) => [...neighbors(ox, oy)].some(([nx, ny]) => land.lava[at(nx, ny)]))
  )
    plan.why = 'dry';
  if (!city.has(kind)) plan.why = 'future';
  if (group === 'honor' && !city.honors.includes(kind)) plan.why = 'unearned';
  plan.places.push({ kind, x: left, y: top, size });
  return plan;
}

/** Whether a building would have hellfire at once: something beside it has to have it, or to pass it on. */
export function isJoined({ land, buildings }, { x, y, size }) {
  for (let along = 0; along < size; along++)
    for (const [ox, oy] of [
      [x + along, y - 1],
      [x + along, y + size],
      [x - 1, y + along],
      [x + size, y + along],
    ]) {
      if (!isOnMap(ox, oy)) continue;
      const tile = at(ox, oy);
      if (land.wire[tile] || land.zone[tile] || buildings.has(land.building[tile])) return true;
    }
  return false;
}

/** Does it, takes the coins, and gives back what's needed to undo it. */
export function carryOut(city, plan) {
  const { land } = city;
  const undo = {
    changes: [],
    corners: [],
    places: [],
    removes: [],
    cost: plan.cost,
    honors: [...city.honors],
  };
  for (const id of plan.removes) undo.places.push(city.remove(id));
  for (const [number, height] of plan.corners) {
    undo.corners.push([number, land.heights[number], height]);
    land.heights[number] = height;
  }
  for (const [layer, tile, value] of plan.changes) {
    undo.changes.push([layer, tile, land[layer][tile], value]);
    land[layer][tile] = value;
  }
  for (const place of plan.places) {
    undo.removes.push(city.place(place).id);
    city.honors = city.honors.filter((kind) => kind !== place.kind);
  }
  city.coins -= plan.cost;
  city.spent += plan.cost;
  city.isStale = true;
  return undo;
}

/** Puts it back, except where the city has gone on without us. */
export function takeBack(city, undo) {
  const { land } = city;
  for (const id of undo.removes) if (city.buildings.has(id)) city.remove(id);
  if (undo.corners.every(([number, , now]) => land.heights[number] === now))
    for (const [number, before] of undo.corners) land.heights[number] = before;
  for (const [layer, tile, before, now] of undo.changes)
    if (land[layer][tile] === now && !land.building[tile]) land[layer][tile] = before;
  for (const building of undo.places) city.putBack(building);
  city.honors = undo.honors;
  city.coins += undo.cost;
  city.spent -= undo.cost;
  city.isStale = true;
}
