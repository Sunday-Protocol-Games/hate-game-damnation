// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The tools, down the left side. The ones that belong together share a button, and it opens a tray beside it.

import { buildings, groups, tools as words } from '../../content/buildings.js';
import { catalog, prices } from '../city/catalog.js';
import { iconFor } from './icons.js';
import { make, number } from './make.js';

const kindsOf = (group) => Object.keys(catalog).filter((kind) => catalog[kind].group === group);
export const TRAYS = {
  zones: ['quarters', 'quartersDense', 'trade', 'tradeDense', 'torment', 'tormentDense', 'dezone'],
  roads: ['road', 'rail', ...kindsOf('road')],
  heat: ['wire', ...kindsOf('heat')],
  coffee: ['pipe', ...kindsOf('coffee'), 'unpipe'],
  service: kindsOf('service'),
  nice: ['tree', ...kindsOf('nice')],
  grim: kindsOf('grim'),
  land: ['raise', 'lower', 'level', 'lava', 'sign'],
  money: kindsOf('money'),
  honor: kindsOf('honor'),
};

const PRICES = {
  quarters: 'zone',
  quartersDense: 'dense',
  trade: 'zone',
  tradeDense: 'dense',
  torment: 'zone',
  tormentDense: 'dense',
  raise: 'land',
  lower: 'land',
  level: 'land',
  unpipe: 'clear',
};
export const wordsOf = (tool) => words[tool] ?? buildings[tool];
export function priceOf(tool) {
  if (catalog[tool]) return catalog[tool].cost;
  if (tool === 'lava') return 80;
  return prices[PRICES[tool] ?? tool] ?? 0;
}

export class Toolbar {
  constructor(game, root, tray) {
    Object.assign(this, { game, root, tray });
    this.open = null;
    const button = (id, name, onclick) =>
      make(
        'button',
        { type: 'button', class: 'tool', title: name, 'aria-label': name, onclick },
        iconFor(id, 42, 42),
      );
    this.buttons = {
      look: button('look', 'Look (L)', () => game.setTool('look')),
      clear: button('clear', 'Bulldozer (X)', () => game.setTool('clear')),
      ...Object.fromEntries(
        Object.keys(TRAYS).map((id) => [id, button(id, groups[id], () => this.toggle(id))]),
      ),
    };
    root.append(...Object.values(this.buttons));
    this.draw();
  }

  toggle(id) {
    this.open = this.open === id ? null : id;
    this.game.sound.effect('tick');
    this.draw();
    if (this.open) this.tray.querySelector('button')?.focus({ preventScroll: true });
  }

  close() {
    if (!this.open) return false;
    const button = this.buttons[this.open];
    this.open = null;
    this.draw();
    button.focus({ preventScroll: true });
    return true;
  }

  draw() {
    const { game, tray, open } = this;
    const { tool, city } = game;
    for (const [id, button] of Object.entries(this.buttons)) {
      const isOn = id === tool || TRAYS[id]?.includes(tool);
      button.setAttribute('aria-pressed', String(isOn));
      if (TRAYS[id]) button.setAttribute('aria-expanded', String(id === open));
      button.hidden = id === 'honor' && !city.earned.length;
    }
    tray.hidden = !open;
    if (!open) return;
    const offers = TRAYS[open].filter((id) => !catalog[id] || city.has(id));
    const later = TRAYS[open].filter((id) => !offers.includes(id));
    tray.replaceChildren(
      make('h2', {}, groups[open]),
      make(
        'div',
        { class: 'offers' },
        ...offers.map((id) => {
          const isMissing = catalog[id]?.group === 'honor' && !city.honors.includes(id);
          const cost = priceOf(id);
          return make(
            'button',
            {
              type: 'button',
              class: 'offer',
              'aria-pressed': String(id === tool),
              disabled: isMissing,
              onclick: () => game.setTool(id),
            },
            iconFor(id, 64, 52),
            make(
              'span',
              {},
              make('b', {}, wordsOf(id).name),
              make(
                'small',
                { class: cost > city.coins ? 'bad' : '' },
                isMissing
                  ? city.earned.includes(id)
                    ? 'built'
                    : 'not earned yet'
                  : cost
                    ? `${number(cost)}${catalog[id] ? '' : ' each'}`
                    : 'free',
              ),
              make('small', {}, wordsOf(id).does),
            ),
          );
        }),
      ),
      later.length ? make('p', { class: 'later' }, `Not invented yet: ${later.length} more.`) : '',
    );
    const at = this.buttons[open].getBoundingClientRect();
    if (innerWidth > 720)
      tray.style.top = `${Math.max(52, Math.min(at.top, innerHeight - tray.offsetHeight - 10))}px`;
    else tray.style.top = '';
    // In a low window the tools stand in two columns, and the tray has to start after both.
    tray.style.left = innerWidth > 720 ? `${this.root.getBoundingClientRect().right + 8}px` : '';
  }
}
