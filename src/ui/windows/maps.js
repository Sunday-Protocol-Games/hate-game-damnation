// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The Maps: the city, colored in by one thing at a time.

import { SCALES } from '../../draw/ground.js';
import { make } from '../make.js';

const MAPS = [
  [null, 'The city itself', ''],
  [
    'heat',
    'Hellfire',
    'Where it reaches. Dark means that a wire is missing, or that there is not enough.',
  ],
  ['coffee', 'Coffee', 'Where it reaches.'],
  ['traffic', 'Traffic', 'The brighter the road, the slower.'],
  ['grim', 'Grimness', 'Pink is grim, and good for pits. Pale is pleasant, and good for homes.'],
  ['value', 'What the staff would pay', 'Bright is dear. This is where homes and shops grow tall.'],
  ['misery', 'Misery of the damned', 'Bright is miserable, and that is what Central pays for.'],
  ['hope', 'Hope', 'Bright is dangerous. Send for the Office of Discouragement.'],
  ['comfort', 'Comfort of the staff', 'Bright is content.'],
  ['warmth', 'Stokers', 'How well they cover it.'],
  ['gloom', 'Discouragement', 'How well it is covered.'],
  ['schooling', 'Schools and colleges', 'How well they cover it.'],
  ['health', 'Infirmaries', 'How well they cover it.'],
];

export const maps = {
  title: 'Maps',
  icon: 'maps',
  draw(game) {
    const { view } = game;
    const shown = MAPS.find(([id]) => id === view.map);
    const scale = make('canvas', { class: 'scale', 'aria-hidden': 'true' });
    Object.assign(scale, { width: 32, height: 1 });
    const pen = scale.getContext('2d');
    for (const [step, color] of SCALES[view.map === 'grim' ? 1 : 0].entries()) {
      pen.fillStyle = `rgb(${color.map(Math.round)})`;
      pen.fillRect(step, 0, 1, 1);
    }
    return [
      make(
        'div',
        { class: 'choices' },
        ...MAPS.map(([id, name]) =>
          make(
            'button',
            {
              type: 'button',
              'data-key': id ?? 'none',
              'aria-pressed': String(view.map === id),
              onclick: () => game.setMap(id),
            },
            name,
          ),
        ),
      ),
      view.map
        ? make(
            'div',
            { class: 'legend' },
            make('span', {}, view.map === 'grim' ? 'Pleasant' : 'None'),
            scale,
            make('span', {}, view.map === 'grim' ? 'Grim' : 'A lot'),
          )
        : null,
      shown?.[2] ? make('p', { class: 'note' }, shown[2]) : null,
      make(
        'button',
        {
          type: 'button',
          'data-key': 'under',
          'aria-pressed': String(game.isUnder),
          onclick: () => game.setUnder(!game.isUnder),
        },
        'Underground (U)',
      ),
    ].filter(Boolean);
  },
  closed: (game) => game.setMap(null),
};
