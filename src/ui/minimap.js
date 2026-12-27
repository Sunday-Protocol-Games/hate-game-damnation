// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The small map in the corner: where everything is, and which part of it the window shows.

import { SIZE, at } from '../city/land.js';
import { STEP } from '../draw/ground.js';
import { turned } from '../draw/voxels.js';

const SCALE = 1; // the canvas has a dot for each tile, and the page makes it larger
const INKS = { quarters: [64, 190, 176], trade: [244, 196, 82], torment: [232, 82, 150] };
const FAINT = { 1: [88, 122, 118], 2: [142, 122, 84], 3: [138, 84, 108] };

export class Minimap {
  constructor(game, canvas) {
    Object.assign(this, { game, canvas });
    canvas.width = canvas.height = SIZE * SCALE;
    this.pen = canvas.getContext('2d');
    this.image = this.pen.createImageData(SIZE, SIZE);
    this.ground = new OffscreenCanvas(SIZE, SIZE);
    const go = (event) => {
      const box = canvas.getBoundingClientRect();
      const { view } = game;
      const [vx, vy] = [
        ((event.clientX - box.left) / box.width) * SIZE,
        ((event.clientY - box.top) / box.height) * SIZE,
      ];
      [view.x, view.y] = view.spot(
        Math.max(0, Math.min(SIZE, vx)),
        Math.max(0, Math.min(SIZE, vy)),
        3,
      );
      game.redraw();
    };
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      go(event);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.buttons) go(event);
    });
  }

  /** The land and what's on it. Now and then is often enough. */
  survey() {
    const { city, view } = this.game;
    const { land } = city;
    const { data } = this.image;
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const tile = at(x, y);
        const height = land.corner(x, y);
        let color = [92 + height * 9, 62 + height * 7, 66 + height * 6];
        const building = city.buildings.get(land.building[tile]);
        if (land.lava[tile]) color = [226, 84, 26];
        if (land.tree[tile]) color = [92, 62, 116];
        if (land.zone[tile]) color = FAINT[land.zone[tile] % 4];
        if (land.rail[tile]) color = [150, 150, 164];
        if (land.road[tile]) color = [26, 20, 30];
        if (building)
          color = building.frozen
            ? [220, 240, 250]
            : building.isEmpty
              ? [80, 70, 80]
              : (INKS[building.kind] ?? [240, 232, 224]);
        const [vx, vy] = turned(x, y, SIZE, view.turn);
        const start = (vy * SIZE + vx) * 4;
        [data[start], data[start + 1], data[start + 2], data[start + 3]] = [...color, 255];
      }
    this.ground.getContext('2d').putImageData(this.image, 0, 0);
  }

  draw() {
    const { game, pen, canvas } = this;
    const { view, city } = game;
    pen.drawImage(this.ground, 0, 0);
    const spot = (px, py) => {
      const [wx, wy] = view.toWorld(px, py);
      const down = (wy + 3 * STEP) / 16;
      const across = wx / 32;
      return [(down + across) / 2, (down - across) / 2];
    };
    pen.strokeStyle = '#fff3c4';
    pen.lineWidth = 1.4;
    pen.beginPath();
    for (const [px, py] of [
      [0, 0],
      [view.canvas.width, 0],
      [view.canvas.width, view.canvas.height],
      [0, view.canvas.height],
    ])
      pen.lineTo(...spot(px, py));
    pen.closePath();
    pen.stroke();
    for (const [thing, color] of [
      [city.sighting, '#ffd05a'],
      [city.angel, '#ffffff'],
    ]) {
      if (!thing) continue;
      const [vx, vy] = turned(thing.x, thing.y, SIZE, view.turn);
      pen.fillStyle = color;
      pen.fillRect(vx - 2, vy - 2, 5, 5);
    }
    canvas.setAttribute(
      'aria-label',
      `Small map of ${city.name}. Choose a place on it to go there.`,
    );
  }
}
