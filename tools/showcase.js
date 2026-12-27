// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Builds the city that goes by behind the front page: node tools/showcase.js
//
// It's made by the same very ordinary Commissioner that the tests use, so it's a real city, with real problems.

import { mkdirSync, writeFileSync } from 'node:fs';
import { Planner } from '../test/planner.js';

const planner = new Planner({
  seed: 8,
  hills: 0.25,
  lava: 0.3,
  woods: 0.4,
  shape: 'lakes',
  name: 'Upper Remand',
});
const city = planner.years(26);
mkdirSync(new URL('../content/cities/', import.meta.url), { recursive: true });
const text = `// Made by tools/showcase.js. Nobody writes one of these by hand.\nexport const showcase = ${JSON.stringify(JSON.stringify(city.save()))};\n`;
writeFileSync(new URL('../content/cities/showcase.js', import.meta.url), text);
console.log(
  `${city.name}: ${city.staff} staff, ${city.souls} damned, ${Math.round(text.length / 1024)} KB`,
);
