// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The City window: what it's called, where it's kept, how to begin another, and how to make things go wrong on purpose.
// And the Options.

import { names, scenarios as contracts, shapes, terms } from '../../../content/places.js';
import { disasters } from '../../city/trouble.js';
import { makeLand } from '../../city/terrain.js';
import { SIZE, at } from '../../city/land.js';
import { AUTO, SLOTS, forget, labelOf } from '../../saves.js';
import { dateOf, make, number } from '../make.js';

const TROUBLES = {
  cold: 'A cold snap',
  angel: 'An angel',
  hope: 'An outbreak of hope',
  audit: 'Auditors',
  kraken: 'Something from the lava',
};
const about = (label) =>
  `${label.name}, ${dateOf(label.days)}: ${number(label.staff)} staff, ${number(label.souls)} damned`;

export function savedCities(game, isSaving) {
  const line = (slot, name) => {
    const label = labelOf(slot);
    return make(
      'li',
      {},
      make('span', {}, make('b', {}, name), make('small', {}, label ? about(label) : 'Empty')),
      make(
        'span',
        { class: 'buttons' },
        isSaving && slot !== AUTO
          ? make(
              'button',
              {
                type: 'button',
                class: 'small',
                'data-key': `save${slot}`,
                onclick: (event) => {
                  if (label && event.target.dataset.sure !== 'yes') {
                    event.target.dataset.sure = 'yes';
                    event.target.textContent = 'Write over it?';
                    return;
                  }
                  game.save(slot);
                },
              },
              'Save',
            )
          : null,
        label
          ? make(
              'button',
              {
                type: 'button',
                class: 'small',
                'data-key': `load${slot}`,
                onclick: () => game.load(slot),
              },
              'Open',
            )
          : null,
        label && isSaving && slot !== AUTO
          ? make(
              'button',
              {
                type: 'button',
                class: 'small',
                'data-key': `drop${slot}`,
                onclick: (event) => {
                  if (event.target.dataset.sure !== 'yes') {
                    event.target.dataset.sure = 'yes';
                    event.target.textContent = 'Sure?';
                    return;
                  }
                  forget(slot);
                  game.windows.refresh('city');
                },
              },
              'Throw away',
            )
          : null,
      ),
    );
  };
  return make(
    'ul',
    { class: 'slots' },
    line(AUTO, 'Kept by itself, every year'),
    ...SLOTS.map((slot) => line(slot, `Drawer ${slot}`)),
  );
}

export function openFile(game) {
  const input = make('input', {
    type: 'file',
    accept: '.json,application/json',
    onchange: async () => {
      const [file] = input.files;
      if (file) game.loadText(await file.text());
    },
  });
  input.click();
}

export const city = {
  title: 'City',
  icon: 'city',
  isWide: true,
  draw(game) {
    const { city } = game;
    const name = make('input', {
      type: 'text',
      id: 'city-name',
      maxlength: '28',
      value: city.name,
      onchange: () => {
        city.name = name.value.trim() || city.name;
        game.changed();
      },
    });
    return [
      make('p', { class: 'field' }, make('label', { for: 'city-name' }, 'Name'), name),
      make('h3', {}, 'Drawers'),
      savedCities(game, true),
      make(
        'div',
        { class: 'buttons' },
        make('button', { type: 'button', onclick: () => game.download() }, 'Save to a file'),
        make('button', { type: 'button', onclick: () => openFile(game) }, 'Open a file'),
        make('button', { type: 'button', onclick: () => game.photograph() }, 'Take a photograph'),
      ),
      make('h3', {}, 'Somewhere else'),
      make(
        'div',
        { class: 'buttons' },
        make(
          'button',
          { type: 'button', onclick: () => game.toTitle() },
          'Leave for the front page',
        ),
      ),
      make('h3', {}, 'Make something go wrong'),
      make('p', { class: 'note' }, 'It cannot be taken back. Save first.'),
      make(
        'div',
        { class: 'buttons' },
        ...Object.entries(TROUBLES).map(([id, name]) =>
          make(
            'button',
            {
              type: 'button',
              onclick: () => {
                if (!disasters[id](city)) game.say('There is nothing here for it to happen to.');
                game.tellNews();
              },
            },
            name,
          ),
        ),
      ),
    ];
  },
};

export const options = {
  title: 'Options',
  icon: 'options',
  draw(game) {
    const { options: now } = game;
    const level = (key, name) => {
      const input = make('input', {
        type: 'range',
        id: `option-${key}`,
        min: '0',
        max: '1',
        step: '0.1',
        value: String(now[key]),
        'data-key': key,
        oninput: () => game.setOption(key, Number(input.value)),
      });
      return make('p', { class: 'field' }, make('label', { for: `option-${key}` }, name), input);
    };
    const check = (key, name, note) => {
      const box = make('input', {
        type: 'checkbox',
        'data-key': key,
        checked: now[key],
        onchange: () => game.setOption(key, box.checked),
      });
      return make(
        'label',
        { class: 'law' },
        box,
        make('span', {}, make('b', {}, name), make('span', {}, note)),
      );
    };
    return [
      level('music', 'Music'),
      level('sounds', 'Sounds'),
      check(
        'hasDisasters',
        'Things go wrong',
        'Cold, angels, auditors. Without this, only your own mistakes.',
      ),
      check('isStill', 'Hold still', 'No moving lava, cars or smoke.'),
      check('isPlain', 'Plain letters', "Your own computer's letters, in place of ours."),
      check(
        'isLarge',
        'Larger buttons and letters',
        'Everything but the city is a quarter larger.',
      ),
      make(
        'div',
        { class: 'buttons' },
        make(
          'button',
          { type: 'button', onclick: () => game.toggleFullScreen() },
          'Fill the whole screen',
        ),
      ),
    ];
  },
};

/** A new city: where, on what terms, and what it looks like from above. */
let wish = null;
const fresh = () => ({
  name: names[Math.floor(Math.random() * names.length)],
  seed: 1 + Math.floor(Math.random() * 99999),
  shape: 'lakes',
  hills: 0.3,
  lava: 0.3,
  woods: 0.4,
  terms: 'easy',
});

export const newCity = {
  title: 'A new city',
  icon: 'zones',
  isMiddle: true,
  isWide: true,
  draw(game) {
    wish ??= fresh();
    const sketch = make('canvas', {
      class: 'sketch',
      role: 'img',
      'aria-label': 'What the land looks like from above',
    });
    Object.assign(sketch, { width: SIZE, height: SIZE });
    const pen = sketch.getContext('2d');
    const paint = () => {
      const land = makeLand({ ...wish, lava: wish.shape === 'plain' ? 0 : wish.lava });
      const image = pen.createImageData(SIZE, SIZE);
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const tile = at(x, y);
          const high = land.corner(x, y);
          const color = land.lava[tile]
            ? [226, 84, 26]
            : land.tree[tile]
              ? [92, 62, 116]
              : [92 + high * 11, 62 + high * 9, 66 + high * 8];
          image.data.set([...color, 255], tile * 4);
        }
      pen.putImageData(image, 0, 0);
    };
    paint();
    const name = make('input', {
      type: 'text',
      id: 'new-name',
      maxlength: '28',
      value: wish.name,
      oninput: () => {
        wish.name = name.value;
      },
    });
    const level = (key, label) => {
      const input = make('input', {
        type: 'range',
        id: `new-${key}`,
        min: '0',
        max: '1',
        step: '0.1',
        value: String(wish[key]),
        oninput: () => {
          wish[key] = Number(input.value);
          paint();
        },
      });
      return make('p', { class: 'field' }, make('label', { for: `new-${key}` }, label), input);
    };
    const pick = (key, list) =>
      make(
        'div',
        { class: 'choices', role: 'group' },
        ...Object.entries(list).map(([id, label]) =>
          make(
            'button',
            {
              type: 'button',
              'data-key': `${key}${id}`,
              'aria-pressed': String(wish[key] === id),
              onclick: () => {
                wish[key] = id;
                game.windows.refresh('newCity');
              },
            },
            label.name ?? label,
          ),
        ),
      );
    return [
      make(
        'div',
        { class: 'two' },
        make(
          'div',
          {},
          sketch,
          make(
            'button',
            {
              type: 'button',
              'data-key': 'again',
              onclick: () => {
                wish.seed = 1 + Math.floor(Math.random() * 99999);
                paint();
              },
            },
            'Another piece of land',
          ),
        ),
        make(
          'div',
          {},
          make('p', { class: 'field' }, make('label', { for: 'new-name' }, 'Name'), name),
          pick('shape', shapes),
          level('hills', 'Hills'),
          level('lava', 'Lava'),
          level('woods', 'Woods'),
        ),
      ),
      make('h3', {}, 'Terms'),
      pick('terms', terms),
      make('p', { class: 'note' }, terms[wish.terms].says),
      make(
        'div',
        { class: 'buttons' },
        make(
          'button',
          {
            type: 'button',
            class: 'main',
            onclick: () => {
              const options = {
                ...wish,
                name: wish.name.trim() || 'New Perdition',
                lava: wish.shape === 'plain' ? 0 : wish.lava,
              };
              wish = null;
              game.begin(options);
            },
          },
          'Sign here',
        ),
      ),
    ];
  },
};

export const contractsWindow = {
  title: 'Contracts',
  icon: 'laws',
  isMiddle: true,
  isWide: true,
  draw: (game) =>
    Object.entries(contracts).map(([id, { name, says, goal }]) =>
      make(
        'article',
        { class: 'contract' },
        make('h3', {}, name),
        make('p', {}, says),
        make('p', {}, make('b', {}, goal)),
        make('button', { type: 'button', onclick: () => game.beginContract(id) }, 'Sign here'),
      ),
    ),
};

export const saved = {
  title: 'Open a city',
  icon: 'city',
  isMiddle: true,
  isWide: true,
  draw: (game) => [
    savedCities(game, false),
    make(
      'div',
      { class: 'buttons' },
      make('button', { type: 'button', onclick: () => openFile(game) }, 'Open a file'),
    ),
  ],
};
