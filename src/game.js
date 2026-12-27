// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The game: it holds the city, the view of it, the tool in your hand and the clock, and everything else asks it.

import { cheatFor } from './cheats.js';
import { inventions, news, filler } from '../content/news.js';
import { buildings, reasons } from '../content/buildings.js';
import { cryptids } from '../content/cryptids.js';
import { firstDay as firstWords, scenarios as contracts } from '../content/places.js';
import { programme } from '../content/tunes.js';
import { sideOf } from './city/advice.js';
import { catalog } from './city/catalog.js';
import { checkFirstDay, judge, openScenario } from './city/goals.js';
import { City, DAYS } from './city/index.js';
import { isOnMap } from './city/land.js';
import { spot } from './city/sightings.js';
import { carryOut, isJoined, planFor, takeBack } from './city/tools.js';
import { View, ZOOMS } from './draw/view.js';
import { AUTO, fetchCity, keep, keepOptions, labelOf, loadOptions } from './saves.js';
import { Sound } from './sound/index.js';
import { Bar } from './ui/bar.js';
import { markFor } from './ui/icons.js';
import { dateOf, fill, make, number } from './ui/make.js';
import { Minimap } from './ui/minimap.js';
import { Keys, Pointer } from './ui/pointer.js';
import { Toolbar, priceOf, wordsOf } from './ui/toolbar.js';
import { Windows } from './ui/windows.js';
import { advisors } from './ui/windows/advisors.js';
import { budget } from './ui/windows/budget.js';
import {
  city as cityWindow,
  contractsWindow,
  newCity,
  options as optionsWindow,
  saved,
} from './ui/windows/cities.js';
import { graphs } from './ui/windows/graphs.js';
import { laws } from './ui/windows/laws.js';
import { look, nameOf, sentence } from './ui/windows/look.js';
import { maps } from './ui/windows/maps.js';
import { album, contract, firstDayWindow, help, paper } from './ui/windows/reading.js';

const PACE = [Infinity, 260, 85, 24]; // milliseconds to a day
const KINDS = {
  budget,
  maps,
  graphs,
  advisors,
  laws,
  paper,
  album,
  help,
  look,
  options: optionsWindow,
  city: cityWindow,
  newCity,
  contracts: contractsWindow,
  contract,
  saved,
  firstDay: firstDayWindow,
};
const UNDER = ['pipe', 'unpipe'];
const LOUD = {
  cold: 'alarm',
  angel: 'alarm',
  kraken: 'alarm',
  hope: 'alarm',
  broke: 'alarm',
  crash: 'alarm',
  audit: 'paper',
  sighting: 'seen',
  spotted: 'award',
  seenAgain: 'coin',
  blank: 'award',
  honor: 'award',
  passed: 'coin',
};

export class Game {
  constructor() {
    const find = (id) => document.getElementById(id);
    this.options = loadOptions();
    this.sound = new Sound();
    this.view = new View(find('city'));
    this.view.icons = Object.fromEntries(
      ['dark', 'lost', 'cold', 'sings', 'seen'].map((id) => [id, markFor(id, 2)]),
    );
    this.city = new City({ seed: 8, lava: 0.3 });
    this.view.city = this.city;
    this.tool = 'look';
    this.speed = 0;
    this.lastSpeed = 1;
    this.owed = 0; // of the next day, in milliseconds
    this.undone = [];
    this.headlines = [];
    this.marker = null;
    this.isPlaying = false;
    this.isUnder = false;
    this.isHidden = false;
    this.parts = {
      title: find('title'),
      play: find('play'),
      hint: find('hint'),
      ticker: find('ticker'),
      live: find('live'),
      side: find('side'),
    };
    this.windows = new Windows(this, find('windows'), KINDS);
    this.bar = new Bar(this, find('bar'));
    this.toolbar = new Toolbar(this, find('tools'), find('tray'));
    this.minimap = new Minimap(this, find('minimap'));
    this.pointer = new Pointer(this);
    this.keys = new Keys(this);
    for (const [id, does] of Object.entries({
      left: () => this.turn(-1),
      right: () => this.turn(1),
      nearer: () => this.zoom(1),
      farther: () => this.zoom(-1),
      under: () => this.setUnder(!this.isUnder),
      undo: () => this.undo(),
      hide: () => this.hide(!this.isHidden),
    }))
      find(id).addEventListener('click', does);
    this.parts.ticker.addEventListener('click', () => {
      const [first] = this.headlines;
      if (first?.x !== undefined) this.goTo(first.x, first.y);
      else this.windows.open('paper');
    });
    addEventListener('resize', () => this.resize());
    addEventListener('pagehide', () => this.isPlaying && keep(AUTO, this.city));
    document.addEventListener('visibilitychange', () => {
      this.sound.pause(document.hidden);
      if (document.hidden && this.isPlaying) keep(AUTO, this.city);
    });
    const wake = () => {
      this.sound.pause(false);
      this.sound.wake();
    };
    addEventListener('pointerdown', wake);
    addEventListener('keydown', wake);
    this.useOptions();
    this.resize();
    this.last = performance.now();
    requestAnimationFrame((now) => this.#frame(now));
  }

  // The clock

  #frame(now) {
    // Asked for first, so that if anything below goes wrong, the city doesn't stop with it.
    requestAnimationFrame((next) => this.#frame(next));
    const passed = Math.min(200, now - this.last);
    this.last = now;
    if (this.isPlaying) {
      this.keys.slide(passed);
      this.#live(passed);
    } else if (!this.options.isStill && this.showcase) {
      this.view.move(passed * 0.016 * this.view.sharp, passed * 0.006 * this.view.sharp);
      this.isStale = true;
    }
    // Thirty pictures a second are plenty for a city; a slow computer gets fewer, so that the buttons stay quick.
    const every = this.options.isStill && !this.speed ? 1000 : Math.max(33, (this.cost ?? 0) * 2.2);
    if (
      this.isStale ||
      now - (this.drawn ?? 0) > every ||
      this.view.isPainting ||
      this.view.isBehind
    ) {
      const started = performance.now();
      this.isStale = false;
      this.drawn = now;
      this.view.draw(this.city, now);
      this.minimap.draw();
      this.cost = (this.cost ?? 8) * 0.9 + (performance.now() - started) * 0.1;
    }
  }

  #live(passed) {
    this.owed += passed;
    const pace = PACE[this.speed];
    const started = performance.now();
    let days = 0;
    while (this.owed >= pace && performance.now() - started < 14) {
      this.owed -= pace;
      this.city.day();
      days++;
      if (this.city.days % DAYS === 1) this.#month();
    }
    if (this.speed === 0 || this.owed > pace * 8) this.owed = 0;
    if (!days) return;
    this.tellNews();
    if (this.city.days % 5 === 0) this.minimap.survey();
    this.bar.draw();
  }

  #month() {
    const { city } = this;
    if (city.month === 0) {
      const invented = inventions[city.year];
      if (invented) {
        this.headline(invented);
        this.toolbar.draw();
      }
      keep(AUTO, city);
    } else if (this.headlines.length < 3 ? city.month % 3 === 0 : city.month % 5 === 0)
      this.headline(fill(pickFrom(filler), { city: city.name }), {}, true);
    for (const id of checkFirstDay(city)) this.#stepDone(id);
    const verdict = judge(city);
    if (verdict) {
      this.setSpeed(0);
      this.sound.effect(verdict === 'won' ? 'award' : 'alarm');
      this.windows.open('contract');
    }
    if (city.months % 9 === 0) this.#nextTune();
    this.windows.refresh();
    if (this.toolbar.open) this.toolbar.draw();
  }

  #nextTune() {
    this.tune = ((this.tune ?? -1) + 1) % programme.length;
    this.sound.play(programme[this.tune]);
  }

  setSpeed(speed) {
    if (speed) this.lastSpeed = speed;
    if (this.speed !== speed)
      this.say(['Time is stopped.', 'Slow.', 'Quick.', 'Very quick.'][speed]);
    this.speed = speed;
    this.owed = 0;
    this.bar.draw();
    this.#hint();
  }

  // What's going on

  /** Turns whatever has happened in the city into headlines. */
  tellNews() {
    for (const event of this.city.takeEvents()) {
      const { name, id, x, y, kind, coins } = event;
      const lines = news[name];
      // Lots stand empty all the time. One in a while is news.
      if (!lines || (name === 'empty' && Math.random() > 0.08)) continue;
      const what = id
        ? cryptids[id].name
        : kind
          ? (buildings[kind]?.name ?? nameOf({ grade: 0, ...event }))
          : '';
      const text = fill(pickFrom(lines), {
        what,
        coins,
        city: this.city.name,
        where: id ? cryptids[id].where : '',
        side: x === undefined ? '' : sideOf(event),
      });
      this.headline(text[0].toUpperCase() + text.slice(1), { x, y }, name === 'empty');
      if (LOUD[name]) this.sound.effect(LOUD[name]);
      if (name === 'honor') this.toolbar.draw();
      if (name === 'dismissed' && this.city.monthsBroke === 14) this.#dismissed();
    }
  }

  headline(text, { x, y } = {}, isQuiet = false) {
    this.headlines.unshift({ text, x, y, days: this.city.days });
    this.headlines.length = Math.min(40, this.headlines.length);
    const { ticker } = this.parts;
    ticker.textContent = text;
    ticker.hidden = false;
    ticker.classList.remove('fresh');
    void ticker.offsetWidth;
    ticker.classList.add('fresh');
    if (!isQuiet) this.say(text);
    this.windows.refresh('paper');
  }

  #dismissed() {
    this.setSpeed(0);
    this.headline(
      'Commissioner walks into woods; last seen from behind. Central lets the ghost stay on',
    );
    this.say(
      'You have been out of coins for 14 months. Central has replaced you, but you may stay on as a ghost, and go on building.',
    );
  }

  /** For whoever is listening, and for the line at the bottom. */
  say(text) {
    this.parts.live.textContent = '';
    this.parts.live.textContent = text;
  }

  describe() {
    if (this.marker)
      this.say(
        sentence(this.city, ...this.marker) +
          (this.view.ghost?.why ? ` ${reasons[this.view.ghost.why]}` : ''),
      );
  }

  #stepDone(id) {
    this.sound.effect('award');
    this.say(`Done: ${firstWords.steps[id][0]}.`);
    this.windows.refresh('firstDay');
  }

  finishStep(id) {
    if (this.city.goals.includes(id)) return;
    this.city.goals.push(id);
    this.windows.refresh('firstDay');
  }

  // Building

  setTool(tool) {
    this.tool = tool;
    this.keys.forget();
    this.sound.effect('tick');
    this.point(null);
    if (
      UNDER.includes(tool) !== this.isUnder &&
      (UNDER.includes(tool) || catalog[tool]?.group !== 'coffee')
    )
      this.setUnder(UNDER.includes(tool));
    if (tool !== 'look') this.view.map ??= null;
    this.toolbar.draw();
    if (innerWidth <= 720 && this.toolbar.open) this.toolbar.close();
    this.#hint();
    if (this.marker) this.plan(this.marker, this.marker);
    this.view.canvas.focus({ preventScroll: true });
  }

  /** The mouse is over a tile, or over nothing. */
  point(tile) {
    this.view.cursor = tile;
    this.view.ghost = null;
    if (tile && this.tool !== 'look') this.plan(tile, tile);
    else this.#hint();
    this.isStale = true;
  }

  plan(from, to) {
    this.view.cursor = to;
    const plan = this.tool === 'look' ? null : planFor(this.city, this.tool, ...from, ...to);
    this.view.ghost = plan;
    this.#hint(plan, from, to);
    this.isStale = true;
  }

  build(from, to) {
    const { city, tool } = this;
    if (tool === 'sign') return void this.#sign(...to);
    const plan = planFor(city, tool, ...from, ...to);
    if (plan.why) {
      this.sound.effect('no');
      this.say(reasons[plan.why]);
    } else {
      this.undone.push(carryOut(city, plan));
      if (this.undone.length > 40) this.undone.shift();
      this.sound.effect(
        tool === 'clear'
          ? 'clear'
          : catalog[tool]
            ? 'place'
            : ['road', 'rail', 'wire', 'pipe'].includes(tool)
              ? 'lay'
              : 'zone',
      );
      this.say(`${wordsOf(tool).name}: ${number(plan.cost)} coins. ${number(city.coins)} left.`);
      if (catalog[tool]?.group === 'honor') this.setTool('look');
    }
    this.changed();
    this.point(to);
    if (plan.why) this.#hint(plan, from, to);
    return undefined;
  }

  undo() {
    const last = this.undone.pop();
    if (!last) return void this.say('There is nothing to take back.');
    takeBack(this.city, last);
    this.sound.effect('back');
    this.say('Taken back.');
    this.changed();
    return undefined;
  }

  /** Something was built or altered by hand. */
  changed() {
    if (this.city.isStale || !this.speed) this.city.takeStock();
    for (const id of checkFirstDay(this.city)) this.#stepDone(id);
    this.minimap.survey();
    this.bar.draw();
    this.windows.refresh('look');
    this.toolbar.draw();
    this.isStale = true;
  }

  #sign(x, y) {
    const { signs } = this.city;
    const old = signs.find((sign) => sign.x === x && sign.y === y);
    const text = make('input', {
      type: 'text',
      maxlength: '40',
      value: old?.text ?? '',
      'aria-label': 'What the sign says',
    });
    const form = make(
      'form',
      {
        class: 'signing',
        onsubmit: (event) => {
          event.preventDefault();
          this.city.signs = signs.filter((sign) => sign !== old);
          const words = text.value.trim();
          if (words) this.city.signs.push({ x, y, text: words });
          const cheat = cheatFor(words);
          if (cheat) {
            this.headline(cheat(this.city), {}, true);
            this.sound.effect('award');
            this.changed();
          }
          form.remove();
          this.isStale = true;
          this.view.canvas.focus({ preventScroll: true });
        },
      },
      make('label', {}, 'What does it say?'),
      text,
      make('button', { type: 'submit' }, 'Put it up'),
    );
    this.parts.play.querySelector('.signing')?.remove();
    this.parts.play.append(form);
    text.focus();
  }

  look(x, y) {
    const { sighting } = this.city;
    if (sighting && Math.abs(sighting.x - x) < 2.5 && Math.abs(sighting.y - y) < 2.5) {
      spot(this.city);
      this.tellNews();
      this.windows.open('album');
      this.bar.draw();
      return;
    }
    this.marker = [x, y];
    this.view.cursor = [x, y];
    this.windows.open('look', { x, y });
    this.isStale = true;
  }

  /** The line at the bottom: the tool, and what it would do here. */
  #hint(plan = null, from = null, to = null) {
    const { hint } = this.parts;
    const { tool } = this;
    if (!this.isPlaying) return;
    if (tool === 'look') {
      hint.replaceChildren(
        this.speed ? '' : make('b', {}, 'Time is stopped. '),
        this.speed
          ? ''
          : matchMedia('(pointer: coarse)').matches
            ? 'Press play.'
            : 'Press play, or the space bar.',
      );
      hint.hidden = Boolean(this.speed);
      return;
    }
    hint.hidden = false;
    const { name, does } = wordsOf(tool);
    if (!plan)
      return void hint.replaceChildren(
        make('b', {}, `${name}. `),
        make('span', { class: 'does' }, does),
        catalog[tool]
          ? ` ${number(priceOf(tool))} coins, and ${number(catalog[tool].upkeep)} a month.`
          : '',
      );
    const wide =
      from && (from[0] !== to[0] || from[1] !== to[1])
        ? `${Math.abs(from[0] - to[0]) + 1} by ${Math.abs(from[1] - to[1]) + 1}. `
        : '';
    hint.replaceChildren(
      make('b', {}, `${name}. `),
      wide,
      plan.why
        ? make('span', { class: 'bad' }, reasons[plan.why])
        : make('b', { class: 'cost' }, `${number(plan.cost)} coins`),
      !plan.why && catalog[tool]?.burns && !isJoined(this.city, plan.places[0])
        ? make('span', { class: 'bad' }, ' It will need a wire.')
        : '',
    );
    return undefined;
  }

  // Looking

  resize() {
    const { canvas } = this.view;
    this.view.resize(canvas.clientWidth, canvas.clientHeight, globalThis.devicePixelRatio || 1);
    this.isStale = true;
    if (this.toolbar.open) this.toolbar.draw();
  }

  redraw() {
    this.isStale = true;
  }

  turn(quarter) {
    this.view.turnBy(quarter);
    this.minimap.survey();
    this.isStale = true;
  }

  zoom(step, px, py) {
    const at = ZOOMS.indexOf(this.view.zoom);
    const next = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, at + step))];
    if (next !== this.view.zoom) this.view.zoomTo(next, px, py);
    this.isStale = true;
  }

  goTo(x, y) {
    this.view.lookAt(x, y);
    this.view.cursor = [x, y];
    if (this.view.zoom < 1) this.view.zoom = 1;
    this.isStale = true;
  }

  /** Keeps the marker on the screen. */
  follow([x, y]) {
    const { view } = this;
    const [[wx, wy]] = view.outline(x, y);
    const [px, py] = view.toScreen(wx, wy);
    const edge = 130 * view.sharp;
    const { width, height } = view.canvas;
    if (px < edge || py < edge || px > width - edge || py > height - edge)
      view.move((px - width / 2) * 0.6, (py - height / 2) * 0.6);
    this.isStale = true;
  }

  setMap(map) {
    this.view.map = map;
    if (map) this.setUnder(false);
    this.windows.refresh('maps');
    this.isStale = true;
  }

  setUnder(isUnder) {
    this.isUnder = isUnder;
    this.view.isUnder = isUnder;
    document.getElementById('under').setAttribute('aria-pressed', String(isUnder));
    this.windows.refresh('maps');
    this.isStale = true;
  }

  hide(isHidden) {
    this.isHidden = isHidden;
    this.parts.play.classList.toggle('bare', isHidden);
    document.getElementById('hide').setAttribute('aria-pressed', String(isHidden));
    this.say(
      isHidden
        ? 'Everything but the city is hidden. Press H to have it back.'
        : 'Everything is back.',
    );
  }

  toggleFullScreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  }

  setOption(key, value) {
    this.options[key] = value;
    keepOptions(this.options);
    this.useOptions();
  }

  useOptions() {
    const { music, sounds, isStill, isPlain, isLarge, hasDisasters } = this.options;
    this.view.isStill = isStill;
    this.city.hasDisasters = hasDisasters;
    document.documentElement.classList.toggle('plain', isPlain);
    document.documentElement.classList.toggle('large', isLarge);
    document.documentElement.classList.toggle('still', isStill);
    this.sound.setLoud(music, sounds);
    this.isStale = true;
  }

  // Coming and going

  #enter(city, isNew = false) {
    this.city = city;
    this.view.city = city;
    this.showcase = false;
    city.hasDisasters = this.options.hasDisasters;
    this.undone = [];
    this.headlines = [];
    this.marker = null;
    this.windows.closeAll();
    this.isPlaying = true;
    this.parts.title.hidden = true;
    this.parts.play.hidden = false;
    this.parts.ticker.hidden = true;
    this.view.map = null;
    this.view.turn = 0;
    this.view.zoom = 1;
    if (city.start) this.view.lookAt(city.start[0] + 10, city.start[1]);
    else {
      const all = [...city.buildings.values()];
      const middle = (key) =>
        all.length ? all.reduce((sum, one) => sum + one[key], 0) / all.length : 40;
      this.view.lookAt(Math.round(middle('x')), Math.round(middle('y')));
    }
    this.resize();
    this.minimap.survey();
    this.setSpeed(0);
    this.setTool('look');
    this.bar.draw();
    this.#nextTune();
    if (city.scenario) this.windows.open('contract');
    else if (isNew && !labelOf(AUTO)) this.windows.open('firstDay');
    else if (isNew) this.windows.open('firstDay');
    this.view.canvas.focus({ preventScroll: true });
  }

  begin(options) {
    this.#enter(new City(options), true);
    this.headline(`${this.city.name} is founded; Commissioner arrives by the only road`);
  }

  beginContract(id) {
    this.#enter(openScenario(id, contracts[id].name));
  }

  save(slot) {
    this.say(
      keep(slot, this.city)
        ? `${this.city.name} is in drawer ${slot}.`
        : 'This browser would not keep it. Save it to a file.',
    );
    this.sound.effect('paper');
    this.windows.refresh('city');
  }

  load(slot) {
    const saved = fetchCity(slot);
    if (saved) this.#open(saved);
  }

  loadText(text) {
    try {
      this.#open(JSON.parse(text));
    } catch {
      this.say('That is not a city.');
      this.sound.effect('no');
    }
  }

  #open(saved) {
    this.#enter(City.load(saved));
    this.headline(`${this.city.name}, ${dateOf(this.city.days)}: Commissioner is back at the desk`);
  }

  download() {
    const { city } = this;
    this.#give(
      new Blob([JSON.stringify(city.save())], { type: 'application/json' }),
      `${city.name}, ${city.year}.json`,
    );
  }

  photograph() {
    this.view.canvas.toBlob((blob) => this.#give(blob, `${this.city.name}, ${this.city.year}.png`));
  }

  #give(blob, name) {
    const link = make('a', { href: URL.createObjectURL(blob), download: name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  /** The front page, with somebody else's city going by behind it. */
  toTitle() {
    if (this.isPlaying) keep(AUTO, this.city);
    this.windows.closeAll();
    this.isPlaying = false;
    this.speed = 0;
    this.parts.play.hidden = true;
    this.parts.title.hidden = false;
    document.getElementById('continue').hidden = !labelOf(AUTO);
    this.sound.play('title');
    this.view.ghost = null;
    this.view.cursor = null;
    void this.#show();
  }

  async #show() {
    this.shown ??= JSON.parse((await import('../content/cities/showcase.js')).showcase);
    if (this.isPlaying || !this.shown) return;
    this.city = City.load(this.shown);
    this.view.city = this.city;
    this.view.zoom = 1;
    this.view.turn = 0;
    const all = [...this.city.buildings.values()];
    this.view.lookAt(
      Math.round(all.reduce((sum, { x }) => sum + x, 0) / all.length) - 12,
      Math.round(all.reduce((sum, { y }) => sum + y, 0) / all.length),
    );
    this.showcase = true;
    this.isStale = true;
  }
}

const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];
export { isOnMap };
