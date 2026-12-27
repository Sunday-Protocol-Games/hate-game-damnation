// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Where the cities are kept: in this browser, and nowhere else. Each slot is one long string of JSON.

const PREFIX = 'damnation/';
export const SLOTS = ['1', '2', '3', '4', '5'];
export const AUTO = 'auto';

/** A browser can refuse to keep anything, in a private window for one. Then the game goes on without. */
function safely(does, otherwise = null) {
  try {
    return does();
  } catch {
    return otherwise;
  }
}

export const keep = (slot, city) =>
  safely(() => {
    const label = {
      name: city.name,
      days: city.days,
      staff: city.staff,
      souls: city.souls,
      coins: Math.round(city.coins),
      scenario: city.scenario,
    };
    localStorage.setItem(`${PREFIX}city/${slot}`, JSON.stringify(city.save()));
    localStorage.setItem(`${PREFIX}label/${slot}`, JSON.stringify(label));
    return true;
  }, false);

export const labelOf = (slot) =>
  safely(() => JSON.parse(localStorage.getItem(`${PREFIX}label/${slot}`)));
export const fetchCity = (slot) =>
  safely(() => JSON.parse(localStorage.getItem(`${PREFIX}city/${slot}`)));
export const forget = (slot) =>
  safely(() => {
    localStorage.removeItem(`${PREFIX}city/${slot}`);
    localStorage.removeItem(`${PREFIX}label/${slot}`);
  });

const DEFAULTS = {
  music: 0.6,
  sounds: 0.8,
  isStill: false,
  isPlain: false,
  hasDisasters: true,
  isLarge: false,
};
export const loadOptions = () => ({
  ...DEFAULTS,
  isStill: matchMedia('(prefers-reduced-motion: reduce)').matches,
  ...safely(() => JSON.parse(localStorage.getItem(`${PREFIX}options`)), {}),
});
export const keepOptions = (options) =>
  safely(() => localStorage.setItem(`${PREFIX}options`, JSON.stringify(options)));
