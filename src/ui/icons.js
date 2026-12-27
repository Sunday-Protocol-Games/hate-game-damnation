// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Buttons' pictures: small models, buildings, and tiles of ground, each on a canvas of its own.

import { tilePicture } from '../draw/ground.js';
import { icons } from '../draw/models/icons.js';
import { buildingPicture, treePicture, works } from '../draw/pictures.js';
import { pictureOf } from '../draw/ground.js';
import { photograph } from '../draw/voxels.js';

const kept = new Map();

/** Cuts off whatever's empty around a picture. */
function trim({ width, height, data }) {
  let [left, right, top, bottom] = [width, 0, height, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3]) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  return [left, top, right - left + 1, bottom - top + 1];
}

/** A canvas with the picture in the middle of it, never larger than life, and smaller only if it has to be. */
export function iconFor(id, width = 44, height = 44) {
  const key = `${id}/${width}/${height}`;
  if (!kept.has(key)) kept.set(key, draw(id, width, height));
  // A canvas can only be in one place at a time, so whoever asks gets a copy.
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width, height });
  canvas.getContext('2d').drawImage(kept.get(key), 0, 0);
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}

const FLAT = [0, 0, 0, 0];
const TILES = {
  quarters: ['zone', { value: 1 }],
  quartersDense: ['zone', { value: 5 }],
  trade: ['zone', { value: 2 }],
  tradeDense: ['zone', { value: 6 }],
  torment: ['zone', { value: 3 }],
  tormentDense: ['zone', { value: 7 }],
  road: ['road', { mask: 15 }],
  rail: ['rail', { mask: 10 }],
  pipe: ['under', { mask: 15, value: 3 }],
};

function draw(id, width, height) {
  const canvas = new OffscreenCanvas(width, height);
  const pen = canvas.getContext('2d');
  let picture;
  let box;
  if (icons[id]) {
    const photo = photograph(icons[id]());
    picture = pictureOf(photo.width, photo.height, photo.data);
    box = trim(photo);
  } else {
    if (TILES[id]) picture = tilePicture(TILES[id][0], FLAT, TILES[id][1]).image;
    else if (id === 'tree') picture = treePicture(3, 0, 0).image;
    else if (works[id]) picture = buildingPicture({ kind: id }, 0, 'lit', true).image;
    else return canvas;
    const { width: w, height: h } = picture;
    box = trim({
      width: w,
      height: h,
      data: picture.getContext('2d').getImageData(0, 0, w, h).data,
    });
  }
  const scale = Math.min(1, width / box[2], height / box[3]);
  const [w, h] = [Math.round(box[2] * scale), Math.round(box[3] * scale)];
  pen.imageSmoothingEnabled = scale < 1;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(picture, ...box, Math.floor((width - w) / 2), Math.floor((height - h) / 2), w, h);
  return canvas;
}

/** Any building, for the Look window. */
export function portraitOf(building, light) {
  const picture = buildingPicture(building, 0, light, true);
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: picture.width, height: picture.height });
  canvas.getContext('2d').drawImage(picture.image, 0, 0);
  // A small one is shown at twice its size, so that there's something to look at.
  if (picture.width < 100) canvas.style.width = `${picture.width * 2}px`;
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}

// The signs that float over whatever's in trouble, and a few marks for the bars. One letter is one color.
const INK = {
  k: '#1b0f1c',
  w: '#fff3dc',
  r: '#e0483a',
  o: '#f08a2c',
  y: '#ffd05a',
  b: '#8fd3f0',
  g: '#8f8696',
  p: '#e57ab0',
  n: '#94643c',
  c: '#ecd9b4',
};
const MARKS = {
  dark: [
    '..kkkkkk..',
    '.kwwwwwwk.',
    'kwwwkrwwwk',
    'kwwkrrwwwk',
    'kwwkorkwwk',
    'kwkroorkwk',
    'kwkryyrkwk',
    'kwrkyykwwk',
    '.krwwwwwk.',
    '..kkkkkk..',
  ],
  lost: [
    '..kkkkkk..',
    '.kwwwwwwk.',
    'kwwkkkkwwk',
    'kwwkwwkwwk',
    'kwwwwkkwwk',
    'kwwwkkwwwk',
    'kwwwwwwwwk',
    'kwwwkkwwwk',
    '.kwwwwwwk.',
    '..kkkkkk..',
  ],
  cold: [
    '..kkkkkk..',
    '.kwwbbwwk.',
    'kwbwbbwbwk',
    'kwwbbbbwwk',
    'kbbbwwbbbk',
    'kbbbwwbbbk',
    'kwwbbbbwwk',
    'kwbwbbwbwk',
    '.kwwbbwwk.',
    '..kkkkkk..',
  ],
  sings: [
    '..kkkkkk..',
    '.kwwwwwwk.',
    'kwwkkkkkwk',
    'kwwkwwwkwk',
    'kwwkwwwkwk',
    'kwwkwwwkwk',
    'kwkkwwkkwk',
    'kwkkwwkkwk',
    '.kwwwwwwk.',
    '..kkkkkk..',
  ],
  seen: [
    '..kkkkkk..',
    '.kyyyyyyk.',
    'kyyyrryyyk',
    'kyyyrryyyk',
    'kyyyrryyyk',
    'kyyyrryyyk',
    'kyyyyyyyyk',
    'kyyyrryyyk',
    '.kyyyyyyk.',
    '..kkkkkk..',
  ],
  // The sign for a coin: something small, going away.
  coin: [
    '...kk..kk...',
    '..knnkknnk..',
    '..knnkknnk..',
    '..knnnnnnk..',
    '.knnnnnnnnk.',
    'knnnnnnnnnnk',
    'knnnnwwnnnnk',
    'knnnwwwwnnnk',
    'knnnnwwnnnnk',
    '.knnnnnnnnk.',
    '.kcckkkkcck.',
    '..kk....kk..',
  ],
  staff: [
    '.w......w.',
    '.w......w.',
    '.wwrrrrww.',
    '..rrrrrr..',
    '..rkrrkr..',
    '..rrrrrr..',
    '..rrkkrr..',
    '...rrrr...',
    '.gggggggg.',
    'gggggggggg',
  ],
  damned: [
    '...cccc...',
    '..cccccc..',
    '..ckcckc..',
    '..cccccc..',
    '..cckkcc..',
    '..ckcckc..',
    '...cccc...',
    '.gggggggg.',
    'ggcggggcgg',
    'gggggggggg',
  ],
};
export function markFor(id, scale = 2) {
  const rows = MARKS[id];
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: rows[0].length * scale, height: rows.length * scale });
  const pen = canvas.getContext('2d');
  for (const [y, row] of rows.entries())
    for (const [x, letter] of [...row].entries()) {
      if (letter === '.') continue;
      pen.fillStyle = INK[letter];
      pen.fillRect(x * scale, y * scale, scale, scale);
    }
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}
