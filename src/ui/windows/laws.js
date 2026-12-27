// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The Laws. A box is checked, never filled in.

import { laws as words } from '../../../content/laws.js';
import { laws as facts } from '../../city/laws.js';
import { make, number } from '../make.js';

export const laws = {
  title: 'Laws',
  icon: 'laws',
  isLive: true,
  isWide: true,
  draw(game) {
    const { city } = game;
    const list = (about) =>
      Object.keys(facts)
        .filter((id) => facts[id].about === about)
        .map((id) => {
          const cost = (facts[id].cost * city[about]) / 1000;
          const box = make('input', {
            type: 'checkbox',
            'data-key': id,
            checked: city.laws.includes(id),
            onchange: () => {
              city.laws = box.checked ? [...city.laws, id] : city.laws.filter((one) => one !== id);
              game.sound.effect('place');
              game.changed();
            },
          });
          return make(
            'label',
            { class: 'law' },
            box,
            make(
              'span',
              {},
              make('b', {}, words[id].name),
              make(
                'small',
                { class: 'amount' },
                cost < 0 ? `pays ${number(-cost)} a month` : `${number(cost)} a month`,
              ),
              make('span', {}, words[id].does),
              make('q', {}, words[id].says),
            ),
          );
        });
    return [
      make('h3', {}, 'For the staff'),
      ...list('staff'),
      make('h3', {}, 'For the damned'),
      ...list('souls'),
    ];
  },
};
