// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The codes. They're words on a sign: put one up anywhere in the city, and it comes true, once for each sign. This is
// the only file that knows them, apart from docs/WALKTHROUGH.txt, and a test sees to it that the two agree.
//
// Each is given the city, and gives back what to tell the Commissioner.

import { CRYPTIDS, haunts, sight } from './city/sightings.js';
import { COUNT, SIZE } from './city/land.js';

export const cheats = {
  'EXPENSE IT': (city) => {
    city.coins += 10000;
    return 'Accounts has found 10,000 coins, and asks you not to say where.';
  },
  'NO MORE ROOM': (city) => {
    city.queue += 2000;
    return 'Another 2,000 of the damned are at the gate. They say they were told to come.';
  },
  'I KNOW A GUY': (city) => {
    city.isEarly = true;
    return 'Everything that will ever be invented is on offer now. Do not ask him about returns.';
  },
  'BE NOT AFRAID': (city) => {
    city.land.frost.fill(0);
    city.angel = null;
    city.audit = null;
    for (const building of city.buildings.values()) {
      building.frozen = false;
      building.sings = 0;
      building.hope = Math.min(building.hope, 30);
    }
    city.isStale = true;
    return 'The cold, the angel, the auditors and the singing have all remembered another appointment.';
  },
  'HERE KITTY': (city) => {
    const ids = Object.keys(haunts);
    const wanted = ids.find((id) => !city.album.includes(id)) ?? CRYPTIDS[0];
    for (let tries = 0; tries < COUNT; tries++) {
      const tile = city.dice.below(COUNT);
      if (!haunts[wanted](city, tile)) continue;
      sight(city, wanted, tile % SIZE, Math.floor(tile / SIZE));
      return 'Something has heard you. Look quickly.';
    }
    return 'Something heard you, but there is nowhere here that it likes.';
  },
};

/** What a sign says, without the shouting. */
export const cheatFor = (text) =>
  cheats[
    text
      .toUpperCase()
      .replace(/[^A-Z ]/g, '')
      .trim()
  ] ?? null;
