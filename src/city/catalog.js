// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What everything costs, and what it does. To make the game easier, harder or stranger, start here. What things are
// called, and what's said about them, is in content/buildings.js.
//
// The fields of a building:
//   size      how many tiles along each side
//   cost      in coins, once; upkeep is every month
//   from      the year when it can first be built
//   heat      the hellfire that it makes; `burns` is what it uses
//   cups      the coffee that it makes; `drinks` is what it uses
//   grim      how unpleasant it makes the neighborhood (less than nothing makes it nicer), out to `reach` tiles
//   service   what it looks after, out to `reach` tiles
//   needs     'lava': it has to stand beside some

export const catalog = {
  // Hellfire
  burner: {
    group: 'heat',
    size: 3,
    cost: 3000,
    upkeep: 45,
    heat: 260,
    grim: 70,
    reach: 11,
    from: 1900,
  },
  treadmill: {
    group: 'heat',
    size: 2,
    cost: 1800,
    upkeep: 20,
    heat: 0,
    perSoul: 0.055,
    grim: 34,
    reach: 8,
    from: 1900,
    most: 420,
    least: 70,
  },
  tap: {
    group: 'heat',
    size: 2,
    cost: 5200,
    upkeep: 38,
    heat: 420,
    grim: 24,
    reach: 6,
    from: 1920,
    needs: 'lava',
  },
  meeting: {
    group: 'heat',
    size: 3,
    cost: 14000,
    upkeep: 90,
    heat: 1300,
    grim: 40,
    reach: 9,
    from: 1950,
  },
  thread: {
    group: 'heat',
    size: 3,
    cost: 42000,
    upkeep: 180,
    heat: 4200,
    grim: 30,
    reach: 8,
    from: 1995,
  },
  // Coffee
  roaster: {
    group: 'coffee',
    size: 2,
    cost: 900,
    upkeep: 14,
    cups: 900,
    burns: 12,
    grim: -6,
    reach: 5,
    from: 1900,
  },
  percolator: { group: 'coffee', size: 1, cost: 250, upkeep: 4, cups: 220, burns: 4, from: 1900 },
  espresso: {
    group: 'coffee',
    size: 2,
    cost: 6500,
    upkeep: 55,
    cups: 5200,
    burns: 60,
    grim: -10,
    reach: 6,
    from: 1961,
  },
  // Looking after the place
  stokers: {
    group: 'service',
    size: 2,
    cost: 700,
    upkeep: 32,
    service: 'warmth',
    reach: 17,
    burns: 10,
    drinks: 20,
    from: 1900,
  },
  morale: {
    group: 'service',
    size: 2,
    cost: 800,
    upkeep: 36,
    service: 'gloom',
    reach: 17,
    burns: 10,
    drinks: 20,
    from: 1900,
  },
  school: {
    group: 'service',
    size: 2,
    cost: 600,
    upkeep: 24,
    service: 'schooling',
    reach: 15,
    burns: 12,
    drinks: 30,
    from: 1900,
  },
  college: {
    group: 'service',
    size: 3,
    cost: 3200,
    upkeep: 80,
    service: 'learning',
    reach: 34,
    burns: 40,
    drinks: 120,
    from: 1915,
  },
  infirmary: {
    group: 'service',
    size: 2,
    cost: 1100,
    upkeep: 40,
    service: 'health',
    reach: 19,
    burns: 24,
    drinks: 50,
    from: 1900,
  },
  // For the staff
  garden: { group: 'nice', size: 1, cost: 40, upkeep: 0.6, grim: -20, reach: 4, from: 1900 },
  park: { group: 'nice', size: 3, cost: 420, upkeep: 6, grim: -52, reach: 9, from: 1900 },
  beach: {
    group: 'nice',
    size: 2,
    cost: 900,
    upkeep: 9,
    grim: -46,
    reach: 9,
    needs: 'lava',
    from: 1912,
  },
  kennel: {
    group: 'nice',
    size: 3,
    cost: 2400,
    upkeep: 30,
    grim: -40,
    reach: 14,
    burns: 20,
    drinks: 40,
    from: 1925,
  },
  arena: {
    group: 'nice',
    size: 4,
    cost: 6000,
    upkeep: 70,
    grim: -36,
    reach: 22,
    burns: 90,
    drinks: 260,
    from: 1935,
  },
  // For the damned
  line: { group: 'grim', size: 2, cost: 350, upkeep: 5, grim: 46, reach: 8, burns: 6, from: 1900 },
  speaker: {
    group: 'grim',
    size: 1,
    cost: 220,
    upkeep: 4,
    grim: 36,
    reach: 7,
    burns: 4,
    from: 1926,
  },
  cartyard: {
    group: 'grim',
    size: 2,
    cost: 800,
    upkeep: 8,
    grim: 58,
    reach: 9,
    burns: 4,
    from: 1937,
  },
  hold: {
    group: 'grim',
    size: 2,
    cost: 1500,
    upkeep: 16,
    grim: 70,
    reach: 11,
    burns: 24,
    from: 1962,
  },
  blowers: {
    group: 'grim',
    size: 2,
    cost: 2200,
    upkeep: 20,
    grim: 88,
    reach: 12,
    burns: 10,
    from: 1977,
  },
  slides: {
    group: 'grim',
    size: 2,
    cost: 3000,
    upkeep: 24,
    grim: 96,
    reach: 13,
    burns: 30,
    from: 1987,
  },
  password: {
    group: 'grim',
    size: 2,
    cost: 4200,
    upkeep: 30,
    grim: 108,
    reach: 14,
    burns: 40,
    from: 1999,
  },
  replyall: {
    group: 'grim',
    size: 3,
    cost: 9000,
    upkeep: 52,
    grim: 130,
    reach: 19,
    burns: 110,
    from: 2006,
  },
  // Getting about
  depot: {
    group: 'road',
    size: 2,
    cost: 700,
    upkeep: 26,
    service: 'buses',
    reach: 15,
    burns: 10,
    grim: 10,
    from: 1921,
  },
  station: {
    group: 'road',
    size: 1,
    cost: 400,
    upkeep: 10,
    burns: 8,
    grim: 8,
    reach: 3,
    from: 1900,
  },
  // Money
  mine: {
    group: 'money',
    size: 3,
    cost: 5000,
    upkeep: 60,
    burns: 520,
    grim: 90,
    reach: 13,
    from: 1920,
  },
  exchange: {
    group: 'money',
    size: 3,
    cost: 8000,
    upkeep: 40,
    burns: 60,
    drinks: 400,
    grim: 18,
    reach: 6,
    from: 1929,
  },
  // Honors. Nobody can buy one: see simulate/honors.js
  house: {
    group: 'honor',
    size: 2,
    cost: 0,
    upkeep: 0,
    grim: -40,
    reach: 9,
    staff: 1500,
    from: 1900,
  },
  statue: {
    group: 'honor',
    size: 1,
    cost: 0,
    upkeep: 0,
    grim: -26,
    reach: 7,
    staff: 5000,
    from: 1900,
  },
  hall: {
    group: 'honor',
    size: 3,
    cost: 0,
    upkeep: 0,
    grim: -34,
    reach: 14,
    staff: 12000,
    from: 1900,
  },
  tower: {
    group: 'honor',
    size: 4,
    cost: 0,
    upkeep: 0,
    grim: 60,
    reach: 10,
    souls: 60000,
    holds: 24000,
    from: 1900,
  },
};

/** What grows by itself in a zone, by the size of its lot. `holds` is for its three grades. */
export const lots = {
  quarters: { 1: [10, 16, 24], 2: [90, 130, 190], 3: [300, 430, 640] },
  trade: { 1: [5, 9, 14], 2: [50, 80, 120], 3: [170, 260, 400] },
  torment: { 1: [30, 45, 70], 2: [220, 330, 480], 3: [720, 1050, 1600] },
};

export const prices = {
  zone: 5,
  dense: 10,
  road: 10,
  roadOverLava: 60,
  rail: 22,
  railOverLava: 90,
  wire: 3,
  wireOverLava: 12,
  pipe: 4,
  tree: 3,
  clear: 1,
  dezone: 1,
  land: 25,
  sign: 0,
};

/** Every month, for each tile. */
export const upkeep = { road: 0.12, rail: 0.22, wire: 0.01, pipe: 0.03 };

/** One damned soul in so many needs somebody to see to it. */
export const SOULS_PER_KEEPER = 9;
/** Out of every hundred demons, so many want a job. */
export const WORKERS = 0.52;

export const FARTHEST_ROAD = 3; // a lot may be so far from a road
export const PIPE_REACH = 3;
export const TERMS = {
  easy: { coins: 20000, pay: 1.25, luck: 0.5 },
  fair: { coins: 12000, pay: 1, luck: 1 },
  hard: { coins: 10000, debt: 10000, pay: 0.85, luck: 1.6 },
};
export const START = 1900;
