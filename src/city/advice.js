// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What the advisors see when they look out of the window. Each piece of advice is a rule that's checked against the
// city, with the numbers that it's about; the words are in content/advisors.js.
//
// `rank` says how much it matters: 3 is on fire, 2 ought to be seen to, 1 is worth knowing, and 0 is for a quiet day.

import { catalog } from './catalog.js';
import { under } from './fields.js';
import { LOAN, budgetFor } from './money.js';
import { SIZE, at } from './land.js';

const round = Math.round;

export function advise(city) {
  const said = [];
  const say = (who, id, rank, values = {}) => said.push({ who, id, rank, values });
  const all = [...city.buildings.values()];
  const has = (kind) => all.some((one) => one.kind === kind);
  const { income, net } = budgetFor(city);
  const { heat, coffee, demand, staff, souls } = city;
  const isBegun = all.length > 0;

  // The Treasurer
  if (city.coins < 0) say('finance', 'broke', 3, { left: Math.max(0, 14 - city.monthsBroke) });
  else if (net < -5 && city.coins / -net < 36)
    say('finance', 'losing', city.coins / -net < 14 ? 3 : 2, {
      net: round(-net),
      months: Math.floor(city.coins / -net),
      best: income.souls > income.quarters ? 'Torment' : 'Quarters',
    });
  if (city.loans.length)
    say('finance', 'certificates', 1, {
      many: city.loans.length,
      interest: round(city.loans.reduce((sum, { rate }) => sum + (LOAN * rate) / 1200, 0)),
    });
  for (const zone of ['quarters', 'trade'])
    if (city.tax[zone] > 8)
      say('finance', 'taxhigh', demand[zone] < 0 ? 2 : 1, { zone, rate: city.tax[zone] });
    else if (city.tax[zone] < 6 && net < 0)
      say('finance', 'taxlow', 1, { zone, rate: city.tax[zone] });
  if (city.holding * city.course > 500)
    say('finance', 'exchange', 2, { coins: round(city.holding * city.course) });
  if (city.coins > 30000 && net > 0) say('finance', 'hoarding', 1, { coins: round(city.coins) });
  if (net >= 0 && city.coins >= 0) say('finance', 'moneyfine', 0, { net: round(net) });

  // Hellfire
  const dark = all.filter(
    (one) =>
      !one.lit && !one.isEmpty && !one.frozen && (!catalog[one.kind] || catalog[one.kind].burns),
  ).length;
  if (!heat.made) say('heat', 'noheat', 3);
  else if (heat.wanted > heat.made)
    say('heat', 'heatshort', 3, { wanted: round(heat.wanted), made: round(heat.made) });
  else {
    if (dark) say('heat', 'dark', 2, { many: dark });
    if (heat.wanted > heat.made * 0.85)
      say('heat', 'heatsoon', 2, { wanted: round(heat.wanted), made: round(heat.made) });
    else say('heat', 'heatfine', 0, { wanted: round(heat.wanted), made: round(heat.made) });
  }
  if (staff > 400 && !has('stokers')) say('heat', 'nostokers', 2, { staff });

  // Roads
  const lost = all.filter(
    (one) =>
      ['quarters', 'trade'].includes(one.kind) && one.commute < 0 && one.age > 1 && !one.isEmpty,
  ).length;
  if (isBegun && !city.isJoined) say('roads', 'noroad', 3);
  if (lost) say('roads', 'lost', lost > 5 ? 2 : 1, { many: lost });
  if (city.jams > 6) say('roads', 'jams', city.jams > 40 ? 2 : 1, { many: city.jams });
  if (city.funding.roads < 90) say('roads', 'roadsunpaid', 1, { paid: city.funding.roads });
  if (city.riders > 0.02) say('roads', 'trains', 0, { riders: round(city.riders * 100) });
  if (city.jams <= 6) say('roads', 'roadsfine', 0);

  // The staff
  const hands = city.jobs ? (staff * 0.52) / city.jobs : 1;
  if (city.jobs > 20 && hands < 0.85) say('staff', 'needhomes', 2);
  else if (staff > 100 && hands > 1.25) say('staff', 'needjobs', 1);
  const homes = all.filter(({ kind, isEmpty }) => kind === 'quarters' && !isEmpty);
  const dry = homes.filter(({ awake }) => !awake).length;
  if (coffee.made && coffee.wanted > coffee.made)
    say('staff', 'coffeeshort', 2, { wanted: round(coffee.wanted), made: round(coffee.made) });
  else if (homes.length > 8 && dry > homes.length * 0.25)
    say('staff', 'nocoffee', 1, { many: dry });
  if (homes.length > 4 && city.comfort < 58)
    say('staff', 'unhappy', city.comfort < 45 ? 2 : 1, {
      comfort: round(city.comfort),
      why: grievance(city, homes),
    });
  else if (homes.length > 4) say('staff', 'staffhappy', 0, { comfort: round(city.comfort) });

  // The damned
  if (!has('torment')) say('torment', 'nopits', isBegun ? 3 : 1);
  if (city.queue > 80 + souls * 0.1) say('torment', 'needpits', 2, { queue: round(city.queue) });
  if (souls > 100 && city.misery < 55)
    say('torment', 'soft', city.misery < 40 ? 2 : 1, { misery: round(city.misery) });
  if (souls > 100 && hands < 0.7) say('torment', 'shorthanded', 2);
  if (souls > 100 && city.misery >= 55)
    say('torment', 'miserable', 0, { misery: round(city.misery) });

  // Hope
  const pits = all.filter(({ kind }) => kind === 'torment');
  const worst = pits.reduce((most, one) => (one.hope > (most?.hope ?? -1) ? one : most), null);
  if (city.hope > 40) say('morale', 'hope', city.hope > 65 ? 2 : 1, { hope: round(city.hope) });
  else if (worst?.hope > 75)
    say('morale', 'worsthope', 1, { hope: round(worst.hope), where: sideOf(worst) });
  else if (souls > 100) say('morale', 'nohope', 0, { hope: round(city.hope) });

  // The future
  const change = city.courses.length > 6 ? city.course / city.courses.at(-7) - 1 : 0;
  if (city.year >= catalog.exchange.from && !has('exchange')) say('coins', 'noexchange', 0);
  if (has('mine'))
    say('coins', 'minehungry', 0, { burns: catalog.mine.burns, coins: round(income.exports) });
  if (city.holding && change < -0.1) say('coins', 'hold', 1, { down: round(-change * 100) });
  else if (city.holding && change > 0.1) say('coins', 'up', 1, { up: round(change * 100) });
  else say('coins', 'flat', 0, { course: city.course.toFixed(2) });

  return said.sort((one, other) => other.rank - one.rank);
}

/** What the homes mind the most: whichever costs them the most points. */
function grievance(city, homes) {
  const sums = {
    'the neighborhood, which is grim': 0,
    'the lack of coffee': 0,
    'the drive to work': 0,
    'the taxes': 0,
    'the schools, or where they ought to be': 0,
  };
  const [grim, coffee, drive, taxes, schools] = Object.keys(sums);
  for (const home of homes) {
    sums[grim] += Math.max(0, under(city.grim, home)) * 0.34;
    sums[coffee] += home.awake ? 0 : 14;
    sums[drive] += home.commute < 0 ? 35 : home.commute * 0.35;
    sums[taxes] += Math.max(0, city.tax.quarters - 7) * 5;
    sums[schools] += 5 - under(city.services.schooling, home) * 0.05;
  }
  return Object.entries(sums).reduce((most, one) => (one[1] > most[1] ? one : most))[0];
}

export function sideOf({ x, y }) {
  const [across, down] = [x / SIZE - 0.5, y / SIZE - 0.5];
  if (Math.hypot(across, down) < 0.14) return 'middle';
  if (Math.abs(across) > Math.abs(down)) return across > 0 ? 'east' : 'west';
  return down > 0 ? 'south' : 'north';
}

/** Everything about one tile, for the Look window and for whoever is listening. */
export function inspect(city, x, y) {
  const tile = at(x, y);
  const { land } = city;
  const building = city.buildings.get(land.building[tile]) ?? null;
  const has = Object.fromEntries(
    ['lava', 'tree', 'road', 'rail', 'wire', 'pipe', 'zone', 'rubble', 'frost'].map((layer) => [
      layer,
      land[layer][tile],
    ]),
  );
  return {
    x,
    y,
    building,
    ...has,
    height: land.top(x, y),
    isHot: Boolean(city.hot[tile]),
    isWet: Boolean(city.wet[tile]),
    isNear: Boolean(city.near[tile]),
    grim: round(city.grim[tile]),
    value: round(city.value[tile]),
    traffic: round(city.traffic[tile]),
    sign: city.signs.find((sign) => sign.x === x && sign.y === y)?.text,
  };
}
