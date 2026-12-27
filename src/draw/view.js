// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The city, as it's seen: from which side, how near, and what's drawn on it. It goes over the tiles from the back to
// the front, so that whatever's nearer covers what's farther, and that's the whole trick.
//
// "World" pixels are what everything's measured in: a tile is 64 of them across. The zoom only comes in at the end.

import { FARTHEST_ROAD, catalog } from '../city/catalog.js';
import { scatter } from '../city/dice.js';
import { CORNERS, DENSE, SHORE, SIZE, at, isOnMap } from '../city/land.js';
import { STEP, TILE, tilePicture } from './ground.js';
import {
  allow,
  angelPicture,
  buildingPicture,
  carPicture,
  creaturePicture,
  isShort,
  polePicture,
  rubblePicture,
  trainPicture,
  treePicture,
} from './pictures.js';
import { turned, unturn } from './voxels.js';

const HALF = TILE / 2;
const QUARTER = TILE / 4;
const HALFWAY = [
  [0, -0.5],
  [0.5, 0],
  [0, 0.5],
  [-0.5, 0],
]; // from the middle of a tile to each of its sides
const MARGIN = 200; // how much farther than the window a sheet goes, on each side, in the screen's dots
export const ZOOMS = [0.25, 0.5, 1, 2, 3, 4];

/** What the maps show: [how much, from 0 to 1, which scale]. */
const share = (value) => Math.max(0, Math.min(1, value));
export const MAPS = {
  heat: (city, tile) => [city.hot[tile] ? 1 : 0.12, 0],
  coffee: (city, tile) => [city.wet[tile] ? 1 : 0.12, 0],
  traffic: (city, tile) => [
    city.land.road[tile] ? 0.12 + share(city.traffic[tile] / 170) * 0.88 : 0,
    0,
  ],
  grim: (city, tile) => [0.5 + share((city.grim[tile] + 100) / 200) - 0.5, 1],
  value: (city, tile) => [share(city.value[tile] / 150), 0],
  warmth: (city, tile) => [city.services.warmth[tile] / 100, 0],
  gloom: (city, tile) => [city.services.gloom[tile] / 100, 0],
  schooling: (city, tile) => [
    Math.max(city.services.schooling[tile], city.services.learning[tile]) / 100,
    0,
  ],
  health: (city, tile) => [city.services.health[tile] / 100, 0],
  misery: (city, tile) => ofBuilding(city, tile, 'torment', 'misery'),
  hope: (city, tile) => ofBuilding(city, tile, 'torment', 'hope'),
  comfort: (city, tile) => ofBuilding(city, tile, 'quarters', 'comfort'),
};
function ofBuilding(city, tile, kind, key) {
  const building = city.buildings.get(city.land.building[tile]);
  return building?.kind === kind ? [0.15 + share(building[key] / 100) * 0.85, 0] : [0, 0];
}

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.pen = canvas.getContext('2d', { alpha: false });
    this.turn = 0;
    this.zoom = 1;
    this.x = 0; // the world pixel in the middle of the window
    this.y = 0;
    this.map = null; // one of MAPS
    this.isUnder = false;
    this.isStill = false; // for whoever asks for less motion
    this.ghost = null; // a plan, and what's being built
    this.cursor = null;
    this.icons = {};
    this.now = 0;
  }

  /** `sharp` is how many of the screen's own dots there are to one of the page's. */
  resize(width, height, sharp) {
    this.sharp = sharp;
    this.canvas.width = Math.max(1, Math.round(width * sharp));
    this.canvas.height = Math.max(1, Math.round(height * sharp));
  }

  /** How many of the screen's dots a world pixel takes. It's always a whole number, or a clean half or quarter. */
  get scale() {
    return this.zoom * Math.max(1, Math.round(this.sharp ?? 1));
  }

  /** Where the back corner of a tile is, in world pixels, if it were at height 0. */
  spot(vx, vy, height = 0) {
    return [(vx - vy) * HALF, (vx + vy) * QUARTER - height * STEP];
  }

  /** Looks at a tile of the city. */
  lookAt(x, y) {
    const [vx, vy] = turned(x, y, SIZE, this.turn);
    [this.x, this.y] = this.spot(vx + 0.5, vy + 0.5, this.city.land.corner(x, y));
  }

  /** The tile in the middle of the window. */
  get middle() {
    return this.tileAt(this.canvas.width / 2, this.canvas.height / 2, true);
  }

  turnBy(quarter) {
    const middle = this.middle;
    this.turn = (this.turn + quarter + 4) % 4;
    if (middle) this.lookAt(...middle);
  }

  /** Nearer or farther, keeping what's under (px, py) where it is. */
  zoomTo(zoom, px = this.canvas.width / 2, py = this.canvas.height / 2) {
    const [wx, wy] = this.toWorld(px, py);
    this.zoom = zoom;
    this.x = wx - (px - this.canvas.width / 2) / this.scale;
    this.y = wy - (py - this.canvas.height / 2) / this.scale;
    this.#stay();
  }

  move(dx, dy) {
    this.x += dx / this.scale;
    this.y += dy / this.scale;
    this.#stay();
  }

  #stay() {
    const reach = SIZE * HALF;
    this.x = Math.max(-reach, Math.min(reach, this.x));
    this.y = Math.max(-60, Math.min(SIZE * HALF, this.y));
  }

  toWorld(px, py) {
    return [
      this.x + (px - this.canvas.width / 2) / this.scale,
      this.y + (py - this.canvas.height / 2) / this.scale,
    ];
  }

  toScreen(wx, wy) {
    return [
      (wx - this.x) * this.scale + this.canvas.width / 2,
      (wy - this.y) * this.scale + this.canvas.height / 2,
    ];
  }

  /** Which tile is under a spot on the screen. The land isn't flat, so it asks the nearest ones first. */
  tileAt(px, py, isLoose = false) {
    const [wx, wy] = this.toWorld(px, py);
    const across = wx / HALF;
    for (let height = 15; height >= 0; height--) {
      const down = (wy + height * STEP) / QUARTER;
      const [vx, vy] = [Math.floor((down + across) / 2), Math.floor((down - across) / 2)];
      for (const [ox, oy] of [
        [vx + 1, vy + 1],
        [vx + 1, vy],
        [vx, vy + 1],
        [vx, vy],
      ]) {
        if (!isOnMap(ox, oy)) continue;
        const [x, y] = unturn(ox, oy, SIZE, this.turn);
        if (this.isIn(wx, wy, this.outline(x, y))) return [x, y];
      }
    }
    if (!isLoose) return null;
    const down = (wy + 3 * STEP) / QUARTER;
    const keep = (value) => Math.max(0, Math.min(SIZE - 1, Math.floor(value)));
    return unturn(keep((down + across) / 2), keep((down - across) / 2), SIZE, this.turn);
  }

  isIn(px, py, points) {
    let isInside = false;
    for (let one = 0, last = 3; one < 4; last = one++) {
      const [ax, ay] = points[one];
      const [bx, by] = points[last];
      if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax)
        isInside = !isInside;
    }
    return isInside;
  }

  /** The corners of a tile as they're seen: back, right, front, left. */
  cornersOf(x, y) {
    const { heights } = this.city.land;
    const first = y * CORNERS + x;
    const all = [
      heights[first],
      heights[first + 1],
      heights[first + CORNERS + 1],
      heights[first + CORNERS],
    ];
    const { turn } = this;
    return turn ? [0, 1, 2, 3].map((corner) => all[(corner - turn + 4) % 4]) : all;
  }

  /** A tile's four corners, in world pixels. */
  outline(x, y, size = 1, lift = null) {
    const [vx, vy] = turned(x, y, SIZE, this.turn);
    const [back, right, front, left] =
      lift === null ? this.cornersOf(x, y) : [lift, lift, lift, lift];
    return [
      this.spot(vx, vy, back),
      this.spot(vx + size, vy, right),
      this.spot(vx + size, vy + size, front),
      this.spot(vx, vy + size, left),
    ];
  }

  /** Which of a tile's neighbors have something, as it's seen: 1, 2, 4 and 8, clockwise from the back right. */
  maskOf(layer, x, y) {
    const { land } = this.city;
    let mask = 0;
    for (const [bit, dx, dy] of SIDES[this.turn])
      if (isOnMap(x + dx, y + dy) ? land[layer][at(x + dx, y + dy)] : layer !== 'lava') mask |= bit;
    return mask;
  }

  /**
   * One picture for the screen. The city itself is painted on a sheet a little larger than the window, and the sheet
   * is laid on the screen. In a large city, seen from far away, painting takes longer than a frame may: then it goes
   * on over several frames, and the last finished sheet is shown until the new one is done. So the map still moves
   * under the hand at once, and so do the marker and whatever's about to be built.
   */
  draw(city, now) {
    this.city = city;
    this.now = now;
    const { canvas, pen, scale } = this;
    const about = [scale, this.turn, this.map, this.isUnder, canvas.width, canvas.height].join();
    // From near by there are so few tiles that the sheet is only in the way: they go straight on the screen.
    const isNear = this.zoom >= 2;
    // Another zoom, side or map, or another city: what's on the sheets is of no use, so this one is painted at once.
    const isNew = isNear || about !== this.about || city !== this.painted;
    if (isNew) {
      this.about = about;
      this.painted = city;
      this.job = null;
      this.done = null;
    }
    this.job ??= this.#begin(isNear);
    const until = performance.now() + (this.done ? 9 : Infinity);
    if (this.#paint(this.job, until)) {
      this.spare = isNear ? null : this.done?.sheet;
      this.done = this.job;
      this.job = null;
    }

    const { sheet, shift, marks, smokes } = this.done;
    const place = this.#shift(canvas);
    if (!isNear) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.imageSmoothingEnabled = false;
      pen.fillStyle = this.isUnder ? '#17101c' : '#241621';
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(sheet, place[0] - shift[0], place[1] - shift[1]);
    }
    pen.setTransform(scale, 0, 0, scale, ...place);
    this.#angel();
    for (const smoke of smokes) this.#smoke(...smoke);
    this.#plan();
    this.#signs();
    this.#marks(marks);
  }

  /** Whether there's a sheet that isn't finished. */
  get isPainting() {
    return Boolean(this.job);
  }

  /** Where the middle of the world goes, on a canvas or on a sheet, so that we're looking at the right place. */
  #shift({ width, height }) {
    return [
      Math.round(width / 2 - this.x * this.scale),
      Math.round(height / 2 - this.y * this.scale),
    ];
  }

  #begin(isNear) {
    const { canvas, scale } = this;
    const margin = isNear ? 0 : MARGIN * 2;
    const [width, height] = [canvas.width + margin, canvas.height + margin];
    let sheet = isNear ? canvas : this.spare;
    this.spare = null;
    if (sheet?.width !== width || sheet.height !== height)
      sheet = new OffscreenCanvas(width, height);
    const pen = isNear ? this.pen : sheet.getContext('2d', { alpha: false });
    const shift = this.#shift(sheet);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = this.isUnder ? '#17101c' : '#241621';
    pen.fillRect(0, 0, width, height);
    pen.imageSmoothingEnabled = false;
    pen.setTransform(scale, 0, 0, scale, ...shift);
    const [left, top] = [-shift[0] / scale, -shift[1] / scale];
    const window = { left, top, right: left + width / scale, bottom: top + height / scale };
    return {
      sheet,
      pen,
      shift,
      window,
      now: this.now,
      frame: this.isStill ? 0 : Math.floor(this.now / 170) % 8,
      row: Math.max(0, Math.floor(top / QUARTER) - 2),
      last: Math.min(2 * SIZE - 2, Math.ceil(window.bottom / QUARTER) + 15),
      marks: [],
      smokes: [],
    };
  }

  /** Paints rows of tiles, from the back to the front, until the time's up. Says whether that was all of them. */
  #paint(job, until) {
    const mine = { pen: this.pen, now: this.now };
    Object.assign(this, {
      pen: job.pen,
      now: job.now,
      frame: job.frame,
      window: job.window,
      marks: job.marks,
      smokes: job.smokes,
    });
    // The first time, half a second of making pictures is better than half a city without houses.
    allow(this.done ? 9 : 500);
    const firstColumn = Math.floor(job.window.left / HALF) - 1;
    const lastColumn = Math.ceil(job.window.right / HALF) + 1;
    for (; job.row <= job.last && performance.now() < until; job.row++) {
      const { row } = job;
      let column = Math.max(firstColumn, row >= SIZE ? row - 2 * SIZE + 2 : -row);
      if ((column + row) % 2) column++;
      const end = Math.min(lastColumn, row >= SIZE ? 2 * SIZE - 2 - row : row);
      for (; column <= end; column += 2) this.#tile((row + column) / 2, (row - column) / 2);
    }
    this.isBehind = isShort();
    Object.assign(this, mine);
    return job.row > job.last;
  }

  #tile(vx, vy) {
    const { city, turn, pen } = this;
    const { land } = city;
    const [x, y] = unturn(vx, vy, SIZE, turn);
    const tile = at(x, y);
    const corners = this.cornersOf(x, y);
    const low = Math.min(...corners);
    const shape = low ? corners.map((corner) => corner - low) : corners;
    const [sx, sy] = this.spot(vx, vy, low);
    const { top, bottom } = this.window;
    if (sy > bottom + 200 || sy < top - 80) return;
    if (vx === SIZE - 1 || vy === SIZE - 1) this.#skirt(vx, vy, corners, land.lava[tile]);
    const put = (kind, options) => {
      const { image, x: dx, y: dy } = tilePicture(kind, shape, options);
      pen.drawImage(image, sx + dx, sy + dy);
    };
    const look = Math.floor(scatter(x, y) * 8);
    const swirl = (vx % 4) + (vy % 4) * 4;

    if (this.isUnder) {
      const value =
        (land.pipe[tile] ? 1 : 0) +
        (land.pipe[tile] && city.wet[tile] ? 2 : 0) +
        (land.building[tile] ? 4 : 0) +
        (catalog[city.buildings.get(land.building[tile])?.kind]?.cups ? 16 : 0) +
        (city.wet[tile] ? 8 : 0);
      put('under', { mask: land.pipe[tile] ? this.maskOf('pipe', x, y) : 0, look, value });
      if (land.building[tile]) this.#footprint(x, y, tile);
      return;
    }
    if (this.map && MAPS[this.map]) {
      if (land.lava[tile]) return put('lava', { frame: 0, look: swirl });
      const [much, scale] = MAPS[this.map](city, tile);
      put('data', { value: (scale << 5) + Math.round(much * 31) });
      if (land.road[tile] && this.map !== 'traffic') this.#shape(x, y, 'rgba(20,10,24,.32)');
      if (land.building[tile]) this.#footprint(x, y, tile);
      return undefined;
    }

    const { frame } = this;
    if (land.lava[tile]) {
      if (land.road[tile]) put('bridge', { mask: this.maskOf('road', x, y), frame, look: swirl });
      else if (land.rail[tile])
        put('trestle', { mask: this.maskOf('rail', x, y), frame, look: swirl });
      else put('lava', { mask: 15 - this.maskOf('lava', x, y), frame, look: swirl });
    } else if (land.road[tile]) {
      put('road', { mask: this.maskOf('road', x, y), look: look % 4 });
      if (land.rail[tile]) put('crossing', { mask: this.maskOf('rail', x, y), look: look % 4 });
    } else if (land.rail[tile]) put('rail', { mask: this.maskOf('rail', x, y), look: look % 4 });
    else if (land.zone[tile] && !land.building[tile])
      put('zone', { value: land.zone[tile], look: look % 4 });
    else put('land', { look, value: this.#soil(x, y) });

    const id = land.building[tile];
    if (id) this.#building(city.buildings.get(id), x, y, vx, vy);
    else {
      const front = this.spot(vx + 1, vy + 1, corners.reduce((sum, corner) => sum + corner, 0) / 4);
      if (land.tree[tile]) this.#stand(treePicture(land.tree[tile], look % 4, turn), front);
      if (land.rubble[tile]) this.#stand(rubblePicture(look % 4, turn), front);
      if (land.road[tile]) this.#cars(x, y, tile, corners, vx, vy);
      if (land.rail[tile]) this.#trains(x, y, tile, corners, vx, vy);
    }
    if (land.wire[tile] && !id) this.#wires(x, y, vx, vy, corners);
    if (land.frost[tile])
      this.#shape(x, y, `rgba(226,246,255,${0.35 + Math.min(0.4, land.frost[tile] / 60)})`);
    const { sighting } = city;
    if (sighting && sighting.x === x && sighting.y === y) this.#creature(sighting, vx, vy, corners);
    if (city.gates.length && city.gates[0] === tile) this.#queue(x, y);
    return undefined;
  }

  /** What sort of ground it is. It comes in patches with ragged edges, and it only depends on where it is. */
  #soil(x, y) {
    const rough = scatter(x, y, 40) * 0.5;
    const here =
      Math.sin(x / 9 + Math.sin(y / 7) * 1.7) + Math.sin(y / 11 + Math.sin(x / 13) * 2.1);
    return here > 1.0 - rough ? 1 : here < -1.3 + rough ? 2 : 0;
  }

  #stand(picture, [x, y], alpha = 1) {
    if (!picture) return;
    if (alpha < 1) this.pen.globalAlpha = alpha;
    this.pen.drawImage(picture.image, Math.round(x + picture.x), Math.round(y + picture.y));
    this.pen.globalAlpha = 1;
  }

  /** How high the floor of a building is: at the highest corner under it. The rest is made up with rock. */
  floorOf({ x, y, size }) {
    const { land } = this.city;
    let high = 0;
    for (let down = y; down <= y + size; down++)
      for (let over = x; over <= x + size; over++) high = Math.max(high, land.corner(over, down));
    return high;
  }

  /**
   * A building is drawn in slices, half a tile wide, each when it's the turn of the tile at its foot. That way
   * whatever stands beside it, a little nearer, is still in front of it.
   */
  #building(building, x, y, vx, vy) {
    if (!building) return;
    const { turn, pen } = this;
    const { size } = building;
    const ends = [
      turned(building.x, building.y, SIZE, turn),
      turned(building.x + size - 1, building.y + size - 1, SIZE, turn),
    ];
    const right = Math.max(ends[0][0], ends[1][0]);
    const front = Math.max(ends[0][1], ends[1][1]);
    const isLeft = vy === front;
    const isRight = vx === right;
    if (!isLeft && !isRight) return;
    const floor = this.floorOf(building);
    const [fx, fy] = this.spot(right + 1, front + 1, floor);
    const corners = this.cornersOf(x, y);
    if (isLeft)
      this.#wall(
        this.spot(vx, vy + 1, floor),
        this.spot(vx + 1, vy + 1, floor),
        floor - corners[3],
        floor - corners[2],
        '#5b3f49',
      );
    if (isRight)
      this.#wall(
        this.spot(vx + 1, vy + 1, floor),
        this.spot(vx + 1, vy, floor),
        floor - corners[2],
        floor - corners[1],
        '#45303f',
      );
    const light = building.isEmpty ? 'empty' : building.lit ? 'lit' : 'unlit';
    const picture = buildingPicture(building, turn, light);
    if (!picture) return;
    const middle = picture.width / 2;
    const slice = (from) =>
      pen.drawImage(
        picture.image,
        from,
        0,
        HALF,
        picture.height,
        fx + picture.x + from,
        fy + picture.y,
        HALF,
        picture.height,
      );
    if (isLeft) slice(middle - (right - vx + 1) * HALF);
    if (isRight) slice(middle + (front - vy) * HALF);
    if (!isLeft || !isRight) return;
    if (building.frozen) this.#shape(building.x, building.y, 'rgba(214,242,255,.5)', size, floor);
    const top = fy + picture.y;
    if (building.lit && !building.isEmpty && !this.isStill)
      for (const [px, py] of picture.smoke)
        this.smokes.push([fx + picture.x + px, top + py, building.id]);
    const trouble = building.isEmpty
      ? null
      : building.sings
        ? 'sings'
        : building.frozen
          ? 'cold'
          : !building.lit && needsHeat(building)
            ? 'dark'
            : building.kind in catalog
              ? null
              : !building.isIn && building.kind === 'torment'
                ? 'lost'
                : building.commute < 0 && building.kind !== 'torment' && building.age > 1
                  ? 'lost'
                  : null;
    if (trouble)
      this.marks.push([trouble, fx, Math.min(fy - size * 24, top + picture.height * 0.35)]);
  }

  #wall([ax, ay], [bx, by], one, other, color) {
    if (one <= 0 && other <= 0) return;
    const { pen } = this;
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(ax, ay - 1);
    pen.lineTo(bx, by - 1);
    pen.lineTo(bx, by + other * STEP);
    pen.lineTo(ax, ay + one * STEP);
    pen.fill();
  }

  /** The edge of the world. */
  #skirt(vx, vy, [, right, front, left], isLava) {
    const deep = 4;
    const drop = (height) => height + deep;
    if (vy === SIZE - 1)
      this.#wall(
        this.spot(vx, vy + 1, left),
        this.spot(vx + 1, vy + 1, front),
        drop(left),
        drop(front),
        isLava ? '#c94a1c' : '#4e3440',
      );
    if (vx === SIZE - 1)
      this.#wall(
        this.spot(vx + 1, vy + 1, front),
        this.spot(vx + 1, vy, right),
        drop(front),
        drop(right),
        isLava ? '#a83616' : '#3a2733',
      );
  }

  /** A tile's shape, or a building's, filled in. */
  #shape(x, y, color, size = 1, lift = null) {
    const points = size > 1 ? this.around(x, y, size, lift) : this.outline(x, y, 1, lift);
    const { pen } = this;
    pen.fillStyle = color;
    pen.beginPath();
    for (const [px, py] of points) pen.lineTo(px, py);
    pen.fill();
  }

  around(x, y, size, lift) {
    const [ax, ay] = turned(x, y, SIZE, this.turn);
    const [bx, by] = turned(x + size - 1, y + size - 1, SIZE, this.turn);
    const [vx, vy] = [Math.min(ax, bx), Math.min(ay, by)];
    return [
      this.spot(vx, vy, lift),
      this.spot(vx + size, vy, lift),
      this.spot(vx + size, vy + size, lift),
      this.spot(vx, vy + size, lift),
    ];
  }

  #footprint(x, y, tile) {
    const { land } = this.city;
    const { pen } = this;
    const points = this.outline(x, y);
    pen.strokeStyle = 'rgba(20,10,24,.75)';
    pen.lineWidth = 1.5;
    for (const [side, [bit, dx, dy]] of SIDES[this.turn].entries()) {
      if (isOnMap(x + dx, y + dy) && land.building[at(x + dx, y + dy)] === land.building[tile])
        continue;
      const which = Math.log2(bit);
      pen.beginPath();
      pen.moveTo(...points[which]);
      pen.lineTo(...points[(which + 1) % 4]);
      pen.stroke();
      if (side > 3) break;
    }
  }

  /** The height of a spot on a tile, u to the right and v to the left. */
  #lift([back, right, front, left], u, v) {
    return back * (1 - u) * (1 - v) + right * u * (1 - v) + front * u * v + left * (1 - u) * v;
  }

  /**
   * Cars. Nobody keeps a list of them: whether there's one here is a sum, of the road, the time and how busy it is. The
   * sum moves along the road, and so does the car.
   */
  #cars(x, y, tile, corners, vx, vy) {
    const busy = this.city.traffic[tile];
    if (busy < 4 || this.zoom < 0.5) return;
    const mask = this.maskOf('road', x, y);
    const much = Math.min(0.75, 0.08 + busy / 190);
    const pace = busy > 110 ? 0.00025 : 0.0009;
    for (const lane of [0, 1]) {
      const go = this.isStill ? 0.4 : this.now * pace + lane * 0.37;
      const [step, part] = [Math.floor(go), go % 1];
      if ((mask & 10) === 10) {
        const along = lane ? vx - step : vx + step;
        const seed = scatter(along, vy, 71 + lane);
        if (seed < much)
          this.#drive(
            corners,
            vx,
            vy,
            lane ? part : 1 - part,
            lane ? 0.62 : 0.38,
            lane ? 0 : 2,
            seed,
          );
      } else if ((mask & 5) === 5) {
        const along = lane ? vy - step : vy + step;
        const seed = scatter(vx, along, 83 + lane);
        if (seed < much)
          this.#drive(
            corners,
            vx,
            vy,
            lane ? 0.38 : 0.62,
            lane ? part : 1 - part,
            lane ? 1 : 3,
            seed,
          );
      }
    }
  }

  #drive(corners, vx, vy, u, v, heading, seed) {
    const which = Math.floor(seed * 4000) % 23;
    const picture = carPicture(which > 7 ? which % 6 : which, heading);
    const [x, y] = this.spot(vx + u, vy + v, this.#lift(corners, u, v));
    this.pen.drawImage(
      picture.image,
      Math.round(x + picture.x),
      Math.round(y + picture.y + picture.width / 4),
    );
  }

  #trains(x, y, tile, corners, vx, vy) {
    if (!this.city.riders || this.zoom < 0.5) return;
    const mask = this.maskOf('rail', x, y);
    const go = this.isStill ? 0.5 : this.now * 0.0016;
    const [step, part] = [Math.floor(go), go % 1];
    let where = null;
    if ((mask & 10) === 10 && (vx - step + 4096) % 17 < 3) where = [part, 0.5, 0];
    else if ((mask & 5) === 5 && (vy - step + 4096) % 17 < 3) where = [0.5, part, 1];
    if (!where) return;
    const picture = trainPicture(where[2]);
    const [px, py] = this.spot(
      vx + where[0],
      vy + where[1],
      this.#lift(corners, where[0], where[1]),
    );
    this.pen.drawImage(
      picture.image,
      Math.round(px + picture.x),
      Math.round(py + picture.y + picture.width / 4),
    );
  }

  /**
   * A pole, and its half of each wire to the next one. Zones grow over wires, and then there's no pole any more: the
   * line goes into the building on one side and comes out on the other. So nothing's drawn on a building, and a pole
   * only runs a wire to one if the line goes on under it, or ends there. Otherwise a street would be a cobweb.
   */
  #wires(x, y, vx, vy, corners) {
    const { city, pen } = this;
    const { land } = city;
    const [px, py] = this.spot(vx + 0.5, vy + 0.5, this.#lift(corners, 0.5, 0.5));
    this.#stand(polePicture(0), [px, py + QUARTER]);
    pen.strokeStyle = city.hot[at(x, y)] ? '#ffb347' : '#2b2430';
    pen.lineWidth = 1;
    const sides = SIDES[this.turn]
      .filter(([, dx, dy]) => isOnMap(x + dx, y + dy))
      .map(([bit, dx, dy]) => {
        const other = at(x + dx, y + dy);
        const [ux, uy] = HALFWAY[Math.log2(bit)];
        return { ux, uy, isWire: land.wire[other], isBuilt: land.building[other] };
      });
    const isEnd = sides.filter(({ isWire }) => isWire).length < 2;
    for (const { ux, uy, isWire, isBuilt } of sides) {
      if (!isWire && !(isBuilt && isEnd)) continue;
      const lift = this.#lift(corners, 0.5 + ux, 0.5 + uy);
      // To the next pole, it's half the way, and the other pole draws the rest. To a building, it's as far as the wall.
      const far = isBuilt ? 1.45 : 1;
      const [ex, ey] = this.spot(vx + 0.5 + ux * far, vy + 0.5 + uy * far, lift);
      for (const side of isBuilt ? [0] : [-5, 5]) {
        const [wx, wy] = ux ? [side, side / 2] : [side, -side / 2];
        pen.beginPath();
        pen.moveTo(px - wx, py - 27 + wy);
        pen.quadraticCurveTo(
          (px + ex) / 2 - wx,
          (py + ey) / 2 - (isBuilt ? 17 : 22) + wy,
          ex - wx,
          ey - (isBuilt ? 11 : 21) + wy,
        );
        pen.stroke();
      }
    }
  }

  #creature({ id, days }, vx, vy, corners) {
    const { pen, now } = this;
    const [x, y] = this.spot(vx + 0.5, vy + 0.5, this.#lift(corners, 0.5, 0.5));
    const hop = this.isStill ? 0 : Math.abs(Math.sin(now / 330)) * 3;
    const picture = creaturePicture(id, 0);
    pen.fillStyle = 'rgba(30,14,30,.4)';
    pen.beginPath();
    pen.ellipse(x, y, 17, 8, 0, 0, 7);
    pen.fill();
    pen.globalAlpha = days < 4 ? days / 4 : 1;
    pen.drawImage(
      picture.image,
      Math.round(x + picture.x),
      Math.round(y + picture.y + picture.width / 4 - hop),
    );
    pen.globalAlpha = 1;
    this.marks.push(['seen', x, y - 46]);
  }

  #angel() {
    const { angel } = this.city;
    if (!angel || this.map || this.isUnder) return;
    const [vx, vy] = turned(angel.x, angel.y, SIZE, this.turn);
    const bob = this.isStill ? 0 : Math.sin(this.now / 400) * 4;
    this.#stand(
      angelPicture(0),
      [...this.spot(vx + 1.4, vy + 1.4, this.city.land.corner(angel.x, angel.y))].map(
        (value, index) => value + index * bob,
      ),
    );
  }

  /** Everybody who's still waiting to be let in, along the first road. */
  #queue(x, y) {
    const { city, pen } = this;
    const [dx, dy] = x === 0 ? [1, 0] : y === 0 ? [0, 1] : x === SIZE - 1 ? [-1, 0] : [0, -1];
    const many = Math.min(48, Math.ceil(city.queue / 7));
    for (let one = 0; one < many; one++) {
      const along = 0.1 + one * 0.16;
      const [wx, wy] = [
        x + (dx ? (dx > 0 ? along : 1 - along) : 0.93),
        y + (dy ? (dy > 0 ? along : 1 - along) : 0.93),
      ];
      const [tx, ty] = [Math.floor(wx), Math.floor(wy)];
      if (!isOnMap(tx, ty) || !city.land.road[at(tx, ty)]) break;
      const [vx, vy] = turnPoint(wx, wy, this.turn);
      const [px, py] = this.spot(vx, vy, city.land.corner(tx, ty));
      const shuffle = this.isStill ? 0 : Math.sin(this.now / 500 + one) > 0.9 ? -1 : 0;
      pen.fillStyle = ['#8fb0b8', '#d9d2df', '#8d8792'][one % 3];
      pen.fillRect(Math.round(px) - 1, Math.round(py) - 6 + shuffle, 3, 5);
      pen.fillStyle = '#bcd3d6';
      pen.fillRect(Math.round(px) - 1, Math.round(py) - 8 + shuffle, 3, 2);
    }
  }

  #smoke(x, y, salt) {
    const { pen, now } = this;
    for (let puff = 0; puff < 4; puff++) {
      const age = (now / 3200 + puff / 4 + (salt % 7) / 7) % 1;
      const wide = 2 + Math.floor(age * 6);
      pen.fillStyle = `rgba(${150 - age * 40},${128 - age * 30},${146 - age * 20},${0.55 * (1 - age)})`;
      pen.fillRect(
        Math.round(x + age * 13 - wide / 2 + Math.sin(age * 9 + salt) * 2),
        Math.round(y - age * 30 - wide / 2),
        wide,
        wide,
      );
    }
  }

  /** What would happen if the button were let go now. */
  #plan() {
    const { ghost, cursor, pen } = this;
    if (ghost) {
      const isGood = !ghost.why;
      const [place] = ghost.places;
      if (place && isOnMap(place.x, place.y)) {
        const floor = this.floorOf(place);
        this.#shape(
          place.x,
          place.y,
          isGood ? 'rgba(143,235,190,.45)' : 'rgba(255,70,70,.5)',
          place.size,
          floor,
        );
        const picture = buildingPicture(place, this.turn, 'lit', true);
        const points = this.around(place.x, place.y, place.size, floor);
        if (!this.isUnder) this.#stand(picture, points[2], isGood ? 0.8 : 0.4);
        const reach = catalog[place.kind].reach;
        if (reach)
          this.#circle(
            place.x + place.size / 2,
            place.y + place.size / 2,
            reach + place.size / 2,
            floor,
          );
      } else
        for (const [x, y] of ghost.tiles)
          this.#shape(x, y, isGood ? 'rgba(160,255,214,.42)' : 'rgba(255,70,70,.45)');
    }
    if (cursor) {
      const points = this.outline(...cursor);
      pen.lineWidth = Math.max(1, 2 / this.zoom);
      for (const [color, inset] of [
        ['#1b0f1c', 1],
        ['#fff3c4', 0],
      ]) {
        pen.strokeStyle = color;
        pen.beginPath();
        for (const [px, py] of points) pen.lineTo(px, py + inset);
        pen.closePath();
        pen.stroke();
      }
    }
  }

  #circle(x, y, r, lift) {
    const { pen } = this;
    pen.strokeStyle = 'rgba(255,243,196,.85)';
    pen.lineWidth = Math.max(1, 1.5 / this.zoom);
    pen.setLineDash([6, 5]);
    pen.beginPath();
    for (let turn = 0; turn <= 60; turn++)
      pen.lineTo(
        ...this.spot(
          ...turnPoint(
            x + Math.cos((turn / 60) * 6.2832) * r,
            y + Math.sin((turn / 60) * 6.2832) * r,
            this.turn,
          ),
          lift,
        ),
      );
    pen.stroke();
    pen.setLineDash([]);
  }

  /** What the Commissioner has put up. The boards are as large as can be read, from however far away. */
  #signs() {
    const { city, pen, sharp } = this;
    if (this.zoom < 0.5 || !city.signs.length) return;
    pen.save();
    pen.setTransform(1, 0, 0, 1, 0, 0);
    const dot = Math.max(1, Math.round(sharp ?? 1)) * 2;
    pen.font = `${dot * 10}px Midway, monospace`;
    pen.textBaseline = 'middle';
    pen.textAlign = 'center';
    for (const { x, y, text } of city.signs) {
      const [vx, vy] = turned(x, y, SIZE, this.turn);
      const lift = this.#lift(this.cornersOf(x, y), 0.5, 0.5);
      const [px, py] = this.toScreen(...this.spot(vx + 0.5, vy + 0.5, lift)).map(Math.round);
      const wide = Math.ceil(pen.measureText(text).width / dot / 2) * dot * 2 + dot * 10;
      const [high, post] = [dot * 14, dot * 9];
      const [left, top] = [px - wide / 2, py - post - high];
      pen.fillStyle = '#1b0f1c';
      pen.fillRect(px - dot, py - post, dot * 2, post);
      pen.fillRect(left - dot, top, wide + dot * 2, high);
      pen.fillRect(left, top - dot, wide, high + dot * 2);
      pen.fillStyle = '#e0bf82';
      pen.fillRect(left, top, wide, high);
      pen.fillStyle = '#b98c50';
      pen.fillRect(left, top + high - dot, wide, dot);
      pen.fillStyle = '#2a1a26';
      pen.fillText(text, px, top + high / 2);
    }
    pen.restore();
  }

  /** One sign for a crowd: where a whole street has the same trouble, a dozen signs only hide the street. */
  #marks(marks) {
    const taken = new Set();
    const apart = (this.zoom < 1 ? 64 : 48) / this.zoom;
    for (const [icon, x, y] of marks) {
      const where = `${icon} ${Math.floor(x / apart)} ${Math.floor(y / apart)}`;
      if (taken.has(where)) continue;
      taken.add(where);
      this.#mark(icon, x, y);
    }
  }

  /** Little signs over whatever's in trouble. They're the same size however far away it is. */
  #mark(icon, x, y) {
    const picture = this.icons[icon];
    if (!picture || (this.zoom < 0.5 && icon !== 'seen')) return;
    const { pen } = this;
    const size = 1 / Math.min(1, this.zoom);
    const bob = this.isStill ? 0 : Math.round(Math.sin(this.now / 300 + x) * 1.5);
    pen.drawImage(
      picture,
      Math.round(x - 10 * size),
      Math.round(y - 20 * size + bob),
      20 * size,
      20 * size,
    );
  }
}

const needsHeat = ({ kind }) => !catalog[kind] || catalog[kind].burns;

/** A spot anywhere in the city, not only the corner of a tile, as it's seen from another side. */
function turnPoint(x, y, turn) {
  if (turn === 1) return [SIZE - y, x];
  if (turn === 2) return [SIZE - x, SIZE - y];
  if (turn === 3) return [y, SIZE - x];
  return [x, y];
}

/** For each way of looking: which neighbor is to the back right, front right, front left and back left. */
const SIDES = [0, 1, 2, 3].map((turn) =>
  [
    [1, 0, -1],
    [2, 1, 0],
    [4, 0, 1],
    [8, -1, 0],
  ].map(([bit, dx, dy]) => {
    const [ox, oy] = unturn(4 + dx, 4 + dy, 9, turn);
    return [bit, ox - 4, oy - 4];
  }),
);

export { DENSE, FARTHEST_ROAD, SHORE };
