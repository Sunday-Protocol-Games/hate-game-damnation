// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Every color in the city, by name. A model is made of these, and the sun does the rest: a top is lighter than a left
// side, and a left side is lighter than a right one.

export const COLORS = {
  // Ground and stone
  ash: '#8a5f5c',
  cinder: '#5c4148',
  basalt: '#463a48',
  rock: '#7a5a5e',
  sand: '#c79a72',
  dirt: '#6b4640',
  pave: '#9b8c93',
  slab: '#b9aab0',
  soot: '#2f2833',
  // Walls
  cream: '#ecd9b4',
  rose: '#d08a7c',
  brick: '#a8483c',
  wine: '#74273c',
  plum: '#6b4a80',
  lilac: '#a58bc4',
  teal: '#3c8c88',
  mint: '#8fc7a4',
  sky: '#7fb0cf',
  navy: '#34436f',
  mustard: '#d3a03c',
  olive: '#8a8a48',
  moss: '#5f7f4c',
  white: '#efe8e4',
  gray: '#8d8792',
  slate: '#5f6073',
  char: '#3d3845',
  bone: '#dccdb2',
  // Roofs
  tile: '#b8513a',
  shingle: '#5d4a63',
  copper: '#5fa58f',
  thatch: '#b98f4e',
  tar: '#454050',
  ruby: '#8f2a3a',
  // Metal, wood and small things
  iron: '#6c6a78',
  steel: '#a9b0bd',
  brass: '#d9a441',
  gold: '#f2c14e',
  rust: '#a35c38',
  wood: '#94643c',
  dark: '#5a3a2c',
  coal: '#26222c',
  rope: '#c9ab78',
  coffee: '#4b2c22',
  red: '#d8382f',
  orange: '#ee7b30',
  yellow: '#f5d04a',
  green: '#4fa35a',
  blue: '#3f7fcb',
  pink: '#e58ba7',
  violet: '#8d5bc0',
  cloth: '#d9d2df',
  skin: '#d0523f',
  imp: '#6f9a4a',
  thorn: '#4d3560',
  bramble: '#6f4a86',
  leaf: '#557a55',
  bloom: '#e0568a',
  hedge: '#40663f',
  lawn: '#7c9150',
  ice: '#cfe9f4',
  snow: '#f4fbff',
  soul: '#bcd3d6',
  ghost: '#8fb0b8',
  // These shine, and don't care where the sun is
  '*lava': '#ff8a1f',
  '*ember': '#ffc53d',
  '*flame': '#fff0a0',
  '*lamp': '#ffe9a8',
  '*glass': '#ffd678',
  '*cool': '#9fe3ea',
  '*sign': '#ff6b9d',
  '*halo': '#fff6c4',
  '*screen': '#7ff0b2',
  // The fire of angels is green and blue, round a white core. Hell's is orange
  '*core': '#f6fffb',
  '*emerald': '#2fd07a',
  '*skyfire': '#4fb8f0',
};

/** What a window looks like when the hellfire's off. */
export const OUT = {
  '*glass': '#3b4460',
  '*cool': '#39526a',
  '*lamp': '#77707c',
  '*sign': '#7a4a60',
  '*screen': '#33483f',
};

export const NAMES = [null, ...Object.keys(COLORS)];
export const NUMBERS = Object.fromEntries(NAMES.map((name, number) => [name, number]));

export const rgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** Shadows here lean to violet and lights lean to gold, as they would beside this much lava. */
export function shade(color, light) {
  const [red, green, blue] = color;
  if (light >= 1) {
    const more = light - 1;
    return [red + (255 - red) * more, green + (244 - green) * more, blue + (205 - blue) * more].map(
      Math.round,
    );
  }
  const less = 1 - light;
  return [red * light + 34 * less, green * light + 14 * less, blue * light + 52 * less].map(
    Math.round,
  );
}

const LIGHTS = [1.05, 0.84, 0.62, 1.24, 0.72]; // top, left, right, a top's edge, a top in the shade

function tableFor(isLit) {
  return NAMES.map((name) => {
    if (!name) return null;
    const shines = name[0] === '*';
    const color = rgb((!isLit && OUT[name]) || COLORS[name]);
    if (shines && (isLit || !OUT[name]))
      return LIGHTS.map((light) => shade(color, 0.92 + (light - 0.8) * 0.2));
    return LIGHTS.map((light) => shade(color, light));
  });
}
export const LIT = tableFor(true);
export const UNLIT = tableFor(false);
/** Nobody lives here: the color goes out of everything. */
export const EMPTY = UNLIT.map(
  (lights) =>
    lights?.map(([red, green, blue]) => {
      const gray = red * 0.4 + green * 0.4 + blue * 0.2;
      return [red, green, blue].map((one, index) =>
        Math.round((one * 0.35 + gray * 0.65) * 0.86 + [10, 4, 8][index]),
      );
    }) ?? null,
);
