// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Coins: in, out, borrowed and bet.

import { START, catalog, upkeep } from './catalog.js';
import { laws } from './laws.js';
import { COUNT } from './land.js';

export const PER_SOUL = 0.07; // from Central, every month, for a soul who couldn't be more miserable
export const STIPEND = 70; // from Central, every month, for existing. It ends when the district can pay its way
/** Central has a scale for large districts, and it goes down. It's the same with what a large staff can be asked for. */
const bulk = (many, half) => 1 / (1 + many / half);
export const LOAN = 5000;
export const MOST_LOANS = 10;

/** What each department asks for in a month, at full pay. */
function wages(city) {
  const { land } = city;
  // The larger a city, the more it takes to run one of anything in it: there are committees.
  const size = 1 + Math.min(1.5, city.staff / 45000);
  const sums = {
    warmth: 0,
    gloom: 0,
    schooling: 0,
    learning: 0,
    health: 0,
    roads: 0,
    heat: 0,
    coffee: 0,
    other: 0,
  };
  for (const { kind } of city.buildings.values()) {
    const facts = catalog[kind];
    if (!facts) continue;
    const { service, group } = facts;
    const which =
      service === 'buses' || group === 'road'
        ? 'roads'
        : (service ?? (group in sums ? group : 'other'));
    sums[which] += facts.upkeep * size;
  }
  let ways = 0;
  for (let tile = 0; tile < COUNT; tile++)
    ways +=
      land.road[tile] * upkeep.road +
      land.rail[tile] * upkeep.rail +
      land.wire[tile] * upkeep.wire +
      land.pipe[tile] * upkeep.pipe;
  sums.roads += ways;
  return sums;
}

export const PAID = ['warmth', 'gloom', 'schooling', 'learning', 'health', 'roads'];

/** The whole budget for one month as things are now: what the Budget window shows, and what the first of the month does. */
export function budgetFor(city) {
  const { tax, funding, terms } = city;
  const income = { stipend: 0, souls: 0, quarters: 0, trade: 0, exports: 0 };
  for (const { kind, pop, misery, comfort, lit } of city.buildings.values()) {
    if (kind === 'torment' || kind === 'tower') income.souls += pop * (misery / 100) * PER_SOUL;
    else if (kind === 'quarters')
      income.quarters += pop * (0.35 + comfort / 90) * tax.quarters * 0.0085;
    else if (kind === 'trade') income.trade += pop * (0.35 + comfort / 90) * tax.trade * 0.0135;
    else if (kind === 'mine' && lit) income.exports += 170 * city.course;
  }
  // Central counts standing in line as a torment, though not as one of the better ones.
  income.souls += Math.min(city.queue, 400 + city.souls * 0.2) * 0.1 * PER_SOUL;
  income.souls *= bulk(city.souls, 150000);
  income.quarters *= bulk(city.staff, 150000);
  income.trade *= bulk(city.staff, 150000);
  income.stipend = Math.max(0, STIPEND * (1 - city.staff / 2500));
  for (const key of Object.keys(income)) income[key] *= terms.pay;
  const outgo = wages(city);
  for (const key of PAID) outgo[key] *= funding[key] / 100;
  outgo.laws = 0;
  for (const id of city.laws) outgo.laws += (laws[id].cost * city[laws[id].about]) / 1000;
  outgo.loans = city.loans.reduce((sum, { rate }) => sum + (LOAN * rate) / 1200, 0);
  const total = (sums) => Object.values(sums).reduce((sum, one) => sum + one, 0);
  return { income, outgo, net: total(income) - total(outgo) };
}

export function settleUp(city) {
  const budget = budgetFor(city);
  city.budget = budget;
  city.coins += budget.net;
  city.lastYear.push(budget.net);
  if (city.lastYear.length > 12) city.lastYear.shift();
  if (city.coins < 0) {
    city.monthsBroke++;
    if (city.monthsBroke === 1) city.tell('broke');
    if (city.monthsBroke === 9) city.tell('lastWarning');
    if (city.monthsBroke >= 14) city.tell('dismissed');
  } else city.monthsBroke = 0;
}

/** What Central would ask for the next certificate, in percent a year. */
export const rateNow = (city) =>
  Math.round((4 + city.loans.length * 0.9 + (city.coins < 0 ? 2 : 0)) * 10) / 10;

export function borrow(city) {
  if (city.loans.length >= MOST_LOANS) return false;
  city.loans.push({ rate: rateNow(city), year: city.year });
  city.coins += LOAN;
  return true;
}

export function repay(city) {
  if (!city.loans.length || city.coins < LOAN) return false;
  // The dearest one first.
  city.loans.sort((one, other) => one.rate - other.rate);
  city.loans.pop();
  city.coins -= LOAN;
  return true;
}

/** The Exchange. What a coin is worth in coins is anybody's guess, and it's guessed again every month. */
export function trade(city, coins) {
  if (![...city.buildings.values()].some(({ kind, lit }) => kind === 'exchange' && lit))
    return false;
  if (coins > 0) {
    const bet = Math.min(coins, Math.floor(city.coins));
    if (bet <= 0) return false;
    city.coins -= bet;
    city.holding += bet / city.course;
  } else {
    const units = Math.min(city.holding, -coins / city.course);
    if (units <= 0) return false;
    city.holding -= units;
    if (city.holding < 0.01) city.holding = 0;
    city.coins += units * city.course;
  }
  return true;
}

export function moveCourse(city) {
  const { dice } = city;
  if (dice.chance(0.022)) {
    city.course *= 0.18 + dice.roll() * 0.2;
    if (city.holding) city.tell('crash');
  } else city.course *= 1 + (dice.roll() - 0.47) * 0.3 + Math.max(0, 0.55 - city.course) * 0.12;
  city.course = Math.max(0.04, Math.min(12, city.course));
  city.courses.push(Number(city.course.toFixed(3)));
  if (city.courses.length > 120) city.courses.shift();
}

export const yearsIn = (city) => city.year - START;
