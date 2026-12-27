// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The laws. What they're called is in content/laws.js.
//
//   cost     coins a month for every thousand, of the staff or of the damned, whichever it's about
//   misery, comfort     added to every pit, or to every home
//   demand   how much more each zone is wanted, from -100 to 100
//   heat, cups          what's used, times this
//   cars     what's on the roads, times this

export const laws = {
  casual: { about: 'staff', cost: 3, comfort: 5 },
  freecoffee: { about: 'staff', cost: 9, comfort: 9, cups: 1.25 },
  dental: { about: 'staff', cost: 12, comfort: 7, demand: { quarters: 8 } },
  carpool: { about: 'staff', cost: 4, comfort: -3, cars: 0.78 },
  dimmer: { about: 'staff', cost: 5, comfort: -2, heat: 0.86 },
  market: { about: 'staff', cost: 4, comfort: 3, demand: { trade: 10 } },
  dawn: { about: 'souls', cost: 2, misery: 6, comfort: -6 },
  icebreaker: { about: 'souls', cost: 3, misery: 7 },
  chairs: { about: 'souls', cost: 1.5, misery: 4 },
  small: { about: 'souls', cost: 1, misery: 3, demand: { trade: -4 } },
  suggestions: { about: 'souls', cost: 1.2, gloom: 10 },
  visitors: { about: 'souls', cost: -4, misery: -5, demand: { trade: 8 } },
};

/** Everything that the laws in force come to. */
export function sumOf(inForce) {
  const sum = {
    misery: 0,
    comfort: 0,
    gloom: 0,
    heat: 1,
    cups: 1,
    cars: 1,
    demand: { quarters: 0, trade: 0, torment: 0 },
  };
  for (const id of inForce) {
    const law = laws[id];
    for (const key of ['misery', 'comfort', 'gloom']) sum[key] += law[key] ?? 0;
    for (const key of ['heat', 'cups', 'cars']) sum[key] *= law[key] ?? 1;
    for (const [zone, more] of Object.entries(law.demand ?? {})) sum.demand[zone] += more;
  }
  return sum;
}
