// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The newspaper, the album, and whatever else there is to read.

import { cryptids } from '../../../content/cryptids.js';
import { about, help as pages, keys } from '../../../content/help.js';
import { paper as masthead } from '../../../content/news.js';
import { firstDay as words, scenarios as contracts } from '../../../content/places.js';
import { firstDay, scenarios } from '../../city/goals.js';
import { CRYPTIDS } from '../../city/sightings.js';
import { iconFor } from '../icons.js';
import { dateOf, make, meter, number } from '../make.js';

export const paper = {
  title: masthead.name,
  icon: 'paper',
  isLive: true,
  isWide: true,
  draw(game) {
    const { headlines, city } = game;
    if (!headlines.length)
      return make('p', {}, 'The first issue comes out when something happens.');
    const [first, ...rest] = headlines;
    const story = ({ text, days, x, y }, tag) =>
      make(
        tag === 'h3' ? 'div' : 'li',
        {},
        tag === 'h3' ? make('h3', {}, text) : text,
        ' ',
        make('small', {}, dateOf(days)),
        x === undefined
          ? ''
          : make(
              'button',
              { type: 'button', class: 'small', onclick: () => game.goTo(x, y) },
              'Go there',
            ),
      );
    return make(
      'div',
      { class: 'sheet' },
      make('p', { class: 'motto' }, `${masthead.motto} · ${city.name} · One coin, or nearest`),
      story(first, 'h3'),
      make('ul', {}, ...rest.map((one) => story(one, 'li'))),
    );
  },
};

export const album = {
  title: (game) => `Coin album: ${game.city.album.length} of ${CRYPTIDS.length}`,
  icon: 'album',
  isLive: true,
  isWide: true,
  draw(game) {
    const { city } = game;
    return [
      make(
        'p',
        { class: 'note' },
        'Every coin in this city is one of these. Catch sight of the creature, and the mint sends you its portrait. Choose a coin to turn it over.',
      ),
      make(
        'div',
        { class: 'coins' },
        ...CRYPTIDS.map((id) => {
          const { name, from, where, says } = cryptids[id];
          if (!city.album.includes(id))
            return make(
              'figure',
              {},
              make('span', { class: 'coin missing', 'aria-hidden': 'true' }, '?'),
              make(
                'figcaption',
                {},
                make('b', {}, 'Not seen yet'),
                make('small', {}, id === 'blank' ? 'Nobody has seen this one.' : `Look ${where}.`),
              ),
            );
          const side = make('img', {
            src:
              id === 'blank' ? 'content/art/coins/blank.png' : `content/art/coins/${id}-heads.png`,
            alt: `${name}: heads`,
            width: '88',
            height: '88',
          });
          let isTails = false;
          const flip = () => {
            isTails = !isTails;
            if (id !== 'blank')
              side.src = `content/art/coins/${id}-${isTails ? 'tails' : 'heads'}.png`;
            side.alt = `${name}: ${isTails ? 'tails, and that is what it is' : 'heads'}`;
            side.classList.remove('flip');
            void side.offsetWidth;
            side.classList.add('flip');
            game.sound.effect('coin');
          };
          return make(
            'figure',
            {},
            make(
              'button',
              { type: 'button', class: 'coin', 'aria-label': `Turn over ${name}`, onclick: flip },
              side,
            ),
            make('figcaption', {}, make('b', {}, name), make('small', {}, `Of ${from}. ${says}`)),
          );
        }),
      ),
    ];
  },
};

export const help = {
  title: 'Help',
  icon: 'help',
  isWide: true,
  draw(game) {
    return [
      make(
        'div',
        { class: 'buttons' },
        make(
          'button',
          { type: 'button', onclick: () => game.windows.open('firstDay') },
          'Your first day, step by step',
        ),
      ),
      ...pages.map(([title, lines]) =>
        make(
          'section',
          {},
          make('h3', {}, title),
          make('ul', {}, ...lines.map((line) => make('li', {}, line))),
        ),
      ),
      make('h3', {}, 'Keys'),
      make(
        'table',
        { class: 'keys' },
        make(
          'tbody',
          {},
          ...keys.map(([key, does]) =>
            make('tr', {}, make('th', { scope: 'row' }, key), make('td', {}, does)),
          ),
        ),
      ),
      make('h3', {}, 'About'),
      ...about.map((line) => make('p', {}, line)),
    ];
  },
};

export const firstDayWindow = {
  title: words.title,
  icon: 'help',
  isLive: true,
  draw(game) {
    const { goals } = game.city;
    const next = Object.keys(firstDay).find((id) => !goals.includes(id));
    return [
      make('p', {}, next ? words.intro : words.done),
      make(
        'ol',
        { class: 'steps' },
        ...Object.entries(words.steps).map(([id, [title, how]]) => {
          const isDone = goals.includes(id);
          return make(
            'li',
            { class: isDone ? 'done' : id === next ? 'next' : '' },
            make(
              'span',
              { class: 'box', role: 'img', 'aria-label': isDone ? 'Done' : 'To do' },
              isDone ? '✓' : '',
            ),
            make('div', {}, make('b', {}, title), id === next ? make('p', {}, how) : ''),
          );
        }),
      ),
    ];
  },
};

const LABELS = {
  damned: 'The damned',
  misery: 'Misery, %',
  staff: 'The staff',
  paid: 'Certificates paid back',
  west: 'Staff on the west side',
  east: 'Damned on the east side',
};

export const contract = {
  title: (game) => contracts[game.city.scenario]?.name ?? 'Contract',
  icon: 'laws',
  isLive: true,
  draw(game) {
    const { city } = game;
    const { says, goal } = contracts[city.scenario];
    const verdict = {
      won: 'Done. Central has sent a letter with a gold edge, and the city is yours for as long as you like.',
      lost: 'The time is up. Central has sent a letter without an edge. You may go on, and nobody will mention it.',
    }[city.verdict];
    return [
      make('p', {}, says),
      make('p', {}, make('b', {}, goal)),
      ...scenarios[city.scenario]
        .progress(city)
        .map(([has, needs, what]) =>
          make(
            'div',
            { class: 'goal' },
            make('span', {}, LABELS[what]),
            meter((has / needs) * 100),
            make('b', {}, `${number(has)} of ${number(needs)}`),
          ),
        ),
      verdict
        ? make('p', { class: 'verdict' }, verdict)
        : make('p', { class: 'note' }, `It is ${city.year}.`),
    ];
  },
};
export { iconFor };
