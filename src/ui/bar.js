// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The bar along the top: the name, the date, the coins, who's here, what's wanted, how fast it goes, and the windows.

import { iconFor, markFor } from './icons.js';
import { dateOf, make, number, signed } from './make.js';

const WINDOWS = [
  ['budget', 'Budget'],
  ['maps', 'Maps'],
  ['graphs', 'Graphs'],
  ['advisors', 'Advisors'],
  ['laws', 'Laws'],
  ['paper', 'Newspaper'],
  ['album', 'Coin album'],
  ['city', 'City: save, load, new'],
  ['options', 'Options'],
  ['help', 'Help'],
];
const SPEEDS = ['Stop', 'Slow', 'Quick', 'Very quick'];
const DEMANDS = [
  ['quarters', 'Q', 'Quarters'],
  ['trade', 'T', 'Trade'],
  ['torment', 'D', 'Torment, for the damned'],
];

export class Bar {
  constructor(game, root) {
    this.game = game;
    this.name = make('strong');
    this.date = make('span', { class: 'date' });
    this.coins = make('b');
    this.net = make('small');
    this.staff = make('b');
    this.souls = make('b');
    this.bars = Object.fromEntries(
      DEMANDS.map(([id, letter, name]) => {
        const fill = make('i');
        const words = make('span', { class: 'unseen' });
        return [
          id,
          {
            fill,
            words,
            name,
            element: make(
              'span',
              { class: `want ${id}`, title: `How much ${name} is wanted` },
              make('span', { class: 'well' }, fill),
              make('em', { 'aria-hidden': 'true' }, letter),
              words,
            ),
          },
        ];
      }),
    );
    this.speeds = SPEEDS.map((name, speed) =>
      make(
        'button',
        {
          type: 'button',
          class: 'speed',
          title: `${name} (${speed || 'space'})`,
          'aria-label': name,
          onclick: () => game.setSpeed(speed),
        },
        make('span', { class: `pips p${speed}`, 'aria-hidden': 'true' }),
      ),
    );
    this.buttons = WINDOWS.map(([id, name]) =>
      make(
        'button',
        {
          type: 'button',
          class: 'icon',
          title: name,
          'aria-label': name,
          onclick: () => game.windows.toggle(id),
        },
        iconFor(id, 36, 36),
      ),
    );
    root.append(
      make('div', { class: 'who' }, this.name, this.date),
      make(
        'div',
        { class: 'stat', title: 'Coins, and what comes in or goes out in a month' },
        markFor('coin'),
        this.coins,
        this.net,
      ),
      make('div', { class: 'stat', title: 'The staff' }, markFor('staff'), this.staff),
      make('div', { class: 'stat', title: 'The damned' }, markFor('damned'), this.souls),
      make('div', { class: 'wants' }, ...DEMANDS.map(([id]) => this.bars[id].element)),
      make('div', { class: 'speeds', role: 'group', 'aria-label': 'Speed' }, ...this.speeds),
      make('nav', { 'aria-label': 'Windows' }, ...this.buttons),
    );
  }

  draw() {
    const { city, speed, windows } = this.game;
    const set = (element, text) => {
      if (element.textContent !== text) element.textContent = text;
    };
    set(this.name, city.name);
    set(this.date, dateOf(city.days));
    set(this.coins, number(city.coins));
    this.coins.classList.toggle('bad', city.coins < 0);
    set(this.net, city.budget ? signed(city.budget.net) : '');
    this.net.classList.toggle('bad', (city.budget?.net ?? 0) < 0);
    set(this.staff, number(city.staff));
    set(this.souls, number(city.souls));
    for (const [id, { fill, words, name }] of Object.entries(this.bars)) {
      const wanted = Math.round(city.demand[id]);
      fill.style.height = `${Math.abs(wanted) / 2}%`;
      fill.className = wanted >= 0 ? 'more' : 'less';
      set(
        words,
        `${name}: ${wanted > 12 ? 'wanted' : wanted < -12 ? 'not wanted' : 'enough'}, ${wanted}. `,
      );
    }
    for (const [which, button] of this.speeds.entries())
      button.setAttribute('aria-pressed', String(which === speed));
    for (const [which, [id]] of WINDOWS.entries())
      this.buttons[which].setAttribute('aria-pressed', String(windows.isOpen(id)));
  }
}
