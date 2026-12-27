// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Whether the contracts can be won: the practice Commissioner of planner.js has to win every one of them. It isn't
// clever, and it never looks at the map, so a person has some years to spare.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judge, openScenario, scenarios } from '../src/city/goals.js';
import { repay } from '../src/city/money.js';
import { Planner } from './planner.js';

for (const [id, { until }] of Object.entries(scenarios))
  test(`${id} can be won before the end of ${until}`, () => {
    const city = openScenario(id, 'Test');
    // The one thing that has to be understood first: the Founder's Mine burns more than it's worth.
    if (id === 'founder')
      for (const { id: which, kind } of [...city.buildings.values()])
        if (kind !== 'burner') city.remove(which);
    const planner = new Planner({ city });
    let verdict = null;
    while (!verdict) {
      planner.month();
      if (id === 'founder' && city.coins > 6000) repay(city);
      verdict = judge(city);
    }
    assert.equal(verdict, 'won', JSON.stringify(scenarios[id].progress(city)));
  });
