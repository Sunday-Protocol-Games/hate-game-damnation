// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// All the pictures of buildings, made when they're first wanted, and kept. Making one takes a few thousandths of a
// second, so there's a limit to how many are made for one frame: the rest turn up in the next.

import { pictureOf } from './ground.js';
import { empty, quarters, torment, trade } from './models/lots.js';
import { angel, cars, creatures, pole, rubble, train, trees } from './models/moving.js';
import { works } from './models/works.js';
import { photograph, turned } from './voxels.js';

const lots = { quarters, trade, torment };
const kept = new Map();
let left = 0; // milliseconds to spend on this frame

export const allow = (milliseconds) => {
  left = milliseconds;
};
export const isShort = () => left <= 0;

function keep(key, make, turn, light, isUrgent) {
  const found = kept.get(key);
  if (found) return found;
  if (left <= 0 && !isUrgent) return null;
  const started = performance.now();
  const model = make();
  const { width, height, data } = photograph(model, turn, light);
  const smoke = model.smoke.map(([x, y, z]) => {
    const [vx, vy] = turned(x, y, model.n, turn);
    return [vx - vy + model.n, height - 1 - model.n + ((vx + vy) >> 1) - z];
  });
  // (x, y) is where to put it, from the front corner of the floor.
  const made = {
    image: pictureOf(width, height, data),
    width,
    height,
    x: -model.n,
    y: -height + 1,
    smoke,
  };
  kept.set(key, made);
  left -= performance.now() - started;
  return made;
}

/** `building` needs a kind, a size, a grade and a look. */
export function buildingPicture(building, turn, light = 'lit', isUrgent = false) {
  const { kind, size = 1, grade = 0, look = 0 } = building;
  if (works[kind]) return keep(`${kind}/${turn}/${light}`, works[kind], turn, light, isUrgent);
  const which = look % (size === 3 ? 5 : 8);
  const make = () =>
    (light === 'empty' ? empty : (_, ...rest) => lots[kind](...rest))(kind, size, grade, which);
  return keep(`${kind}${size}${grade}${which}/${turn}/${light}`, make, turn, light, isUrgent);
}

export const carPicture = (which, turn) =>
  keep(`car${which}/${turn}`, cars[which % cars.length], turn, 'lit', true);
export const trainPicture = (turn) => keep(`train/${turn}`, train, turn, 'lit', true);
export const treePicture = (thick, look, turn) =>
  keep(`tree${thick}${look}/${turn}`, () => trees[thick - 1](look), turn, 'lit', true);
export const polePicture = (turn) => keep(`pole/${turn}`, pole, turn, 'lit', true);
export const rubblePicture = (look, turn) =>
  keep(`rubble${look}/${turn}`, () => rubble(look), turn, 'lit', true);
export const creaturePicture = (id, turn) =>
  keep(`creature/${id}/${turn}`, creatures[id], turn, 'lit', true);
export const angelPicture = (turn) => keep(`angel/${turn}`, angel, turn, 'lit', true);
export { works };
