// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The Advisors. Whoever has the most urgent thing to say is at the top.

import { advice, advisors as people } from '../../../content/advisors.js';
import { advise } from '../../city/advice.js';
import { fill, make } from '../make.js';

const RANKS = ['', 'Worth knowing', 'Soon', 'Now'];

export const advisors = {
  title: 'Advisors',
  icon: 'advisors',
  isLive: true,
  isWide: true,
  opened: (game) => game.finishStep('advisors'),
  draw(game) {
    const all = advise(game.city);
    const order = [...Object.keys(people)].sort(
      (one, other) =>
        (all.find(({ who }) => who === other)?.rank ?? 0) -
        (all.find(({ who }) => who === one)?.rank ?? 0),
    );
    return order.map((who) => {
      const { name, post, hello } = people[who];
      const said = all.filter((one) => one.who === who);
      const loud = said.filter(({ rank }) => rank > 0);
      const shown = loud.length ? loud : said.slice(0, 1);
      return make(
        'article',
        { class: 'advisor' },
        make('img', { src: `content/art/advisors/${who}.png`, alt: '', width: '96', height: '96' }),
        make(
          'div',
          {},
          make('h3', {}, name, make('small', {}, post)),
          ...(shown.length
            ? shown
                .slice(0, 3)
                .map(({ id, rank, values }) =>
                  make(
                    'p',
                    {},
                    rank ? make('b', { class: `rank r${rank}` }, `${RANKS[rank]}: `) : '',
                    fill(advice[id], values),
                  ),
                )
            : [make('p', {}, hello)]),
        ),
      );
    });
  },
};
