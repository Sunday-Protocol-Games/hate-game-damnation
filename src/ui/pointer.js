// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The mouse, the fingers and the keys: everything that's done to the city itself.
//
// With a mouse, the left button uses the tool, and the right one moves the view. With one finger you use the tool, or
// move the view if the tool is Look; two fingers always move it, and spread apart they bring it nearer.

import { tools } from '../city/tools.js';
import { SIZE, isOnMap } from '../city/land.js';
import { turned, unturn } from '../draw/voxels.js';
import { ZOOMS } from '../draw/view.js';

const FAR = 6; // pixels before a press is a drag

export class Pointer {
  #fingers = new Map();
  #start = null; // the tile where a drag of the tool began
  #pan = null;
  #pinch = null;
  #from = null;

  constructor(game) {
    this.game = game;
    const { canvas } = game.view;
    canvas.addEventListener('pointerdown', (event) => this.#down(event));
    canvas.addEventListener('pointermove', (event) => this.#move(event));
    canvas.addEventListener('pointerup', (event) => this.#up(event));
    canvas.addEventListener('pointercancel', (event) => this.#cancel(event));
    canvas.addEventListener('pointerleave', () => {
      if (!this.#start) game.point(null);
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    canvas.addEventListener('wheel', (event) => this.#wheel(event), { passive: false });
  }

  #spot({ clientX, clientY }) {
    const { canvas, sharp } = this.game.view;
    const box = canvas.getBoundingClientRect();
    return [(clientX - box.left) * sharp, (clientY - box.top) * sharp];
  }

  #down(event) {
    const { game } = this;
    const { view } = game;
    view.canvas.setPointerCapture(event.pointerId);
    view.canvas.focus({ preventScroll: true });
    const spot = this.#spot(event);
    this.#fingers.set(event.pointerId, spot);
    this.#from = spot;
    if (this.#fingers.size === 2) {
      this.#start = null;
      game.point(null);
      const [one, other] = this.#fingers.values();
      this.#pinch = { wide: Math.hypot(one[0] - other[0], one[1] - other[1]), zoom: view.zoom };
      this.#pan = [(one[0] + other[0]) / 2, (one[1] + other[1]) / 2];
      return;
    }
    if (event.button === 1 || event.button === 2 || game.tool === 'look') {
      this.#pan = spot;
      return;
    }
    if (event.button) return;
    const tile = view.tileAt(...spot);
    if (!tile) return;
    this.#start = tile;
    game.plan(tile, tile);
  }

  #move(event) {
    const { game } = this;
    const { view } = game;
    const spot = this.#spot(event);
    if (this.#fingers.has(event.pointerId)) this.#fingers.set(event.pointerId, spot);
    if (this.#fingers.size >= 2 && this.#pinch) {
      const [one, other] = this.#fingers.values();
      const middle = [(one[0] + other[0]) / 2, (one[1] + other[1]) / 2];
      view.move(this.#pan[0] - middle[0], this.#pan[1] - middle[1]);
      this.#pan = middle;
      const wanted =
        this.#pinch.zoom * (Math.hypot(one[0] - other[0], one[1] - other[1]) / this.#pinch.wide);
      const near = ZOOMS.reduce((best, zoom) =>
        Math.abs(Math.log(zoom / wanted)) < Math.abs(Math.log(best / wanted)) ? zoom : best,
      );
      if (near !== view.zoom) view.zoomTo(near, ...middle);
      game.redraw();
      return;
    }
    if (this.#pan && this.#fingers.size) {
      view.move(this.#pan[0] - spot[0], this.#pan[1] - spot[1]);
      this.#pan = spot;
      game.redraw();
      return;
    }
    const tile = view.tileAt(...spot, Boolean(this.#start));
    if (this.#start && tile) game.plan(this.#start, tile);
    else if (!this.#fingers.size) game.point(tile);
  }

  #up(event) {
    const { game } = this;
    const { view } = game;
    const spot = this.#spot(event);
    const isFar =
      this.#from && Math.hypot(spot[0] - this.#from[0], spot[1] - this.#from[1]) > FAR * view.sharp;
    const wasPinch = this.#pinch;
    this.#fingers.delete(event.pointerId);
    if (this.#fingers.size < 2) this.#pinch = null;
    if (this.#fingers.size) return;
    const [start, pan] = [this.#start, this.#pan];
    this.#start = null;
    this.#pan = null;
    if (wasPinch) return;
    if (start) {
      game.build(start, view.tileAt(...spot, true));
      return;
    }
    if (pan && !isFar) {
      const tile = view.tileAt(...spot);
      if (event.button === 2 && game.tool !== 'look') game.setTool('look');
      else if (tile) game.look(...tile);
    }
  }

  #cancel(event) {
    this.#fingers.delete(event.pointerId);
    this.#start = null;
    this.#pan = null;
    this.#pinch = null;
    this.game.point(null);
  }

  /** Whether anything was being dragged. */
  letGo() {
    const wasBusy = Boolean(this.#start);
    this.#start = null;
    if (wasBusy) this.game.point(null);
    return wasBusy;
  }

  #wheel(event) {
    event.preventDefault();
    const { game } = this;
    const { view } = game;
    this.turned = (this.turned ?? 0) + event.deltaY * (event.deltaMode ? 30 : 1);
    if (Math.abs(this.turned) < 40) return;
    const step = this.turned < 0 ? 1 : -1;
    this.turned = 0;
    game.zoom(step, ...this.#spot(event));
    void view;
  }
}

const MOVES = { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] };
/** An arrow goes the way it looks as if it would: up the screen is up. */
const ARROWS = { ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0] };

export class Keys {
  held = new Set();
  #anchor = null;

  constructor(game) {
    this.game = game;
    addEventListener('keydown', (event) => this.#down(event));
    addEventListener('keyup', (event) => this.held.delete(event.code));
    addEventListener('blur', () => this.held.clear());
  }

  /** Called for every frame: W, A, S and D slide the view for as long as they're held. */
  slide(milliseconds) {
    let [dx, dy] = [0, 0];
    for (const code of this.held) {
      dx += MOVES[code]?.[0] ?? 0;
      dy += MOVES[code]?.[1] ?? 0;
    }
    if (!dx && !dy) return;
    const far = milliseconds * 1.1 * this.game.view.sharp;
    this.game.view.move(dx * far, dy * far);
    this.game.redraw();
  }

  #down(event) {
    const { game } = this;
    if (event.ctrlKey || event.metaKey || event.altKey) {
      if (event.code === 'KeyZ' && !event.target.matches('input, textarea')) {
        event.preventDefault();
        game.undo();
      }
      return;
    }
    if (!game.isPlaying) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      if (this.#anchor) {
        this.#anchor = null;
        game.plan(game.marker, game.marker);
      } else if (game.pointer.letGo() || game.toolbar.close() || game.windows.closeTop())
        game.redraw();
      else if (game.isHidden) game.hide(false);
      else game.setTool('look');
      return;
    }
    if (event.target.matches('input, textarea, select')) return;
    const isOnCity = event.target === game.view.canvas || event.target === document.body;
    if (MOVES[event.code] && !event.repeat) this.held.add(event.code);
    if (ARROWS[event.code] && isOnCity) {
      event.preventDefault();
      this.#step(ARROWS[event.code], event.shiftKey ? 5 : 1);
      return;
    }
    if (event.code === 'Enter' && isOnCity) {
      event.preventDefault();
      this.#use();
      return;
    }
    // A button that has the focus answers to the space bar by itself.
    if (event.code === 'Space' && event.target.matches('button, summary, a')) return;
    const does = {
      Space: () => game.setSpeed(game.speed ? 0 : game.lastSpeed),
      Digit1: () => game.setSpeed(1),
      Digit2: () => game.setSpeed(2),
      Digit3: () => game.setSpeed(3),
      KeyQ: () => game.turn(-1),
      KeyE: () => game.turn(1),
      Equal: () => game.zoom(1),
      NumpadAdd: () => game.zoom(1),
      Minus: () => game.zoom(-1),
      NumpadSubtract: () => game.zoom(-1),
      KeyZ: () => game.undo(),
      KeyX: () => game.setTool('clear'),
      KeyR: () => game.setTool('road'),
      KeyL: () => game.setTool('look'),
      KeyU: () => game.setUnder(!game.isUnder),
      KeyM: () => game.windows.toggle('maps'),
      KeyH: () => game.hide(!game.isHidden),
      KeyI: () => game.describe(),
      KeyB: () => game.windows.toggle('budget'),
      Slash: () => game.windows.toggle('help'),
    }[event.code];
    if (!does || event.repeat) return;
    event.preventDefault();
    does();
  }

  #step([dx, dy], far) {
    const { game } = this;
    const { view } = game;
    game.marker ??= view.middle;
    const [vx, vy] = turned(...game.marker, SIZE, view.turn);
    const next = unturn(vx + dx * far, vy + dy * far, SIZE, view.turn);
    if (!isOnMap(...next)) return;
    game.marker = next;
    game.plan(this.#anchor ?? next, next);
    game.follow(next);
    game.describe();
  }

  #use() {
    const { game } = this;
    if (!game.marker) return void this.#step([0, 0], 1);
    if (game.tool === 'look') return void game.look(...game.marker);
    if (tools[game.tool].drag === 'point' || this.#anchor) {
      game.build(this.#anchor ?? game.marker, game.marker);
      this.#anchor = null;
      return undefined;
    }
    this.#anchor = game.marker;
    game.say('Begun here. Go to the other end and press Enter again, or Escape to let go.');
    return undefined;
  }

  forget() {
    this.#anchor = null;
  }
}
