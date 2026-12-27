// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The shy ones. Every so often something is seen in the city, for as long as it takes a person to say "look". Whoever
// clicks on it in time gets its coin. What they are is in content/cryptids.js.

import { COUNT, SIZE, at, neighbors } from './land.js';

const hasTree = ({ land }, tile) => land.tree[tile] > 1;
const isShore = ({ land }, tile) =>
  !land.lava[tile] &&
  !land.building[tile] &&
  [...neighbors(tile % SIZE, Math.floor(tile / SIZE))].some(([x, y]) => land.lava[at(x, y)]);

/** Where each one is ever seen. */
export const haunts = {
  jackalope: ({ land }, tile) =>
    !land.tree[tile] &&
    !land.zone[tile] &&
    !land.road[tile] &&
    !land.lava[tile] &&
    !land.building[tile],
  squonk: hasTree,
  bigfoot: hasTree,
  trout: ({ land }, tile) => land.lava[tile],
  hoopsnake: ({ land, traffic }, tile) => land.road[tile] && traffic[tile] < 40,
  devil: ({ land, buildings }, tile) => buildings.get(land.building[tile])?.isEmpty,
  wampus: ({ land }, tile) => land.rubble[tile] || (land.zone[tile] && !land.building[tile]),
  serpent: ({ land }, tile) =>
    land.lava[tile] &&
    [...neighbors(tile % SIZE, Math.floor(tile / SIZE))].every(([x, y]) => land.lava[at(x, y)]),
  yeti: ({ land }, tile) =>
    land.corner(tile % SIZE, Math.floor(tile / SIZE)) > 7 || land.frost[tile] > 0,
  chupacabra: ({ buildings, land }, tile) =>
    !land.building[tile] &&
    !land.lava[tile] &&
    [...neighbors(tile % SIZE, Math.floor(tile / SIZE))].some(([x, y]) =>
      ['garden', 'park', 'kennel'].includes(buildings.get(land.building[at(x, y)])?.kind),
    ),
  kraken: isShore,
};
export const BLANK = 'blank';
export const CRYPTIDS = [...Object.keys(haunts), BLANK];

const STAYS = 24; // days

export function sight(city, id, x, y) {
  city.sighting = { id, x, y, days: STAYS };
  city.tell('sighting', { id, x, y });
}

/** Every day: whatever's there goes on its way, and now and then something else comes. */
export function watch(city) {
  if (city.sighting) {
    if (--city.sighting.days <= 0) {
      city.missed++;
      city.sighting = null;
    }
    return;
  }
  if (city.days < 100 || !city.dice.chance(0.0062)) return;
  // One that isn't in the album yet is likelier. It has heard about the others.
  const ids = Object.keys(haunts);
  const fresh = ids.filter((id) => !city.album.includes(id));
  const id = fresh.length && city.dice.chance(0.75) ? city.dice.pick(fresh) : city.dice.pick(ids);
  for (let tries = 0; tries < 400; tries++) {
    const tile = city.dice.below(COUNT);
    if (haunts[id](city, tile)) return void sight(city, id, tile % SIZE, Math.floor(tile / SIZE));
  }
}

/** Somebody clicked on it. */
export function spot(city) {
  const { sighting } = city;
  if (!sighting) return null;
  city.sighting = null;
  const { id } = sighting;
  const isNew = !city.album.includes(id);
  const coins = isNew ? 600 : 150;
  if (isNew) city.album.push(id);
  city.coins += coins;
  city.course = Math.min(12, city.course * 1.12);
  city.tell(isNew ? 'spotted' : 'seenAgain', { id, coins, x: sighting.x, y: sighting.y });
  // Nobody has seen the last one. It comes by mail.
  if (CRYPTIDS.length - 1 === city.album.length && !city.album.includes(BLANK)) {
    city.album.push(BLANK);
    city.coins += 2000;
    city.tell('blank', { coins: 2000 });
  }
  return id;
}
