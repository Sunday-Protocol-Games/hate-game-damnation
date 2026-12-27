// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The Budget: what comes in, what goes out, and the few things that a Commissioner can do about it.

import {
  LOAN,
  MOST_LOANS,
  PAID,
  borrow,
  budgetFor,
  rateNow,
  repay,
  trade,
} from '../../city/money.js';
import { make, number, signed } from '../make.js';

const NAMES = {
  stipend: 'Settling-in money',
  souls: 'Central, for the damned',
  quarters: 'Taxes on Quarters',
  trade: 'Taxes on Trade',
  exports: 'The Mine',
  warmth: 'Stokers',
  gloom: 'Discouragement',
  schooling: 'Schools',
  learning: 'Colleges',
  health: 'Infirmaries',
  roads: 'Roads, trains, wires, pipes',
  heat: 'Power plants',
  coffee: 'Coffee',
  other: 'Parks, pits and the rest',
  laws: 'Laws',
  loans: 'Interest',
};

export const budget = {
  title: 'Budget',
  icon: 'budget',
  isLive: true,
  draw(game) {
    const { city } = game;
    const { income, outgo, net } = budgetFor(city);
    const again = () => {
      game.windows.refresh('budget');
      game.changed();
    };
    const rate = (zone, name) => {
      const step = (by) =>
        make(
          'button',
          {
            type: 'button',
            class: 'small',
            'data-key': `${zone}${by}`,
            'aria-label': `${name} tax ${by > 0 ? 'up' : 'down'}`,
            onclick: () => {
              city.tax[zone] = Math.max(0, Math.min(20, city.tax[zone] + by));
              again();
            },
          },
          by > 0 ? '+' : '−',
        );
      return make(
        'span',
        { class: 'stepper' },
        step(-1),
        make('b', {}, `${city.tax[zone]}%`),
        step(1),
      );
    };
    const slider = (key) => {
      const shown = make('b', {}, `${city.funding[key]}%`);
      const input = make('input', {
        type: 'range',
        min: '0',
        max: '120',
        step: '10',
        value: String(city.funding[key]),
        'data-key': key,
        'aria-label': `${NAMES[key]}: how much of what they ask for`,
        oninput: () => {
          shown.textContent = `${input.value}%`;
          city.funding[key] = Number(input.value);
        },
        onchange: again,
      });
      return make('span', { class: 'slider' }, input, shown);
    };
    const line = (name, amount, control = '') =>
      make(
        'tr',
        {},
        make('th', { scope: 'row' }, name),
        make('td', {}, control),
        make('td', { class: 'amount' }, amount),
      );
    const hasExchange = [...city.buildings.values()].some(
      ({ kind, lit }) => kind === 'exchange' && lit,
    );
    return [
      make(
        'table',
        { class: 'budget' },
        make(
          'thead',
          {},
          make(
            'tr',
            {},
            make('th', { colspan: '2' }, 'In'),
            make('th', { class: 'amount' }, 'A month'),
          ),
        ),
        make(
          'tbody',
          {},
          income.stipend ? line(NAMES.stipend, number(income.stipend)) : null,
          line(NAMES.souls, number(income.souls)),
          line(NAMES.quarters, number(income.quarters), rate('quarters', 'Quarters')),
          line(NAMES.trade, number(income.trade), rate('trade', 'Trade')),
          income.exports ? line(NAMES.exports, number(income.exports)) : null,
        ),
        make('thead', {}, make('tr', {}, make('th', { colspan: '2' }, 'Out'), make('th', {}, ''))),
        make(
          'tbody',
          {},
          ...Object.keys(outgo)
            .filter((key) => outgo[key] > 0.4 || PAID.includes(key))
            .map((key) =>
              line(NAMES[key], number(outgo[key]), PAID.includes(key) ? slider(key) : ''),
            ),
        ),
        make(
          'tfoot',
          {},
          make(
            'tr',
            {},
            make('th', { colspan: '2' }, 'Every month'),
            make('td', { class: `amount ${net < 0 ? 'bad' : ''}` }, signed(net)),
          ),
        ),
      ),
      make(
        'p',
        { class: 'note' },
        'Departments on less than 100% reach less far. Under 70%, the auditors take an interest.',
      ),
      make('h3', {}, `Certificates: ${city.loans.length} of ${MOST_LOANS}`),
      make(
        'p',
        { class: 'note' },
        `Each is ${number(LOAN)} coins now, to be paid back whenever you like. A new one would cost ${rateNow(city)}% a year.`,
      ),
      make(
        'div',
        { class: 'buttons' },
        make(
          'button',
          {
            type: 'button',
            'data-key': 'borrow',
            disabled: city.loans.length >= MOST_LOANS,
            onclick: () => {
              borrow(city);
              game.sound.effect('coin');
              again();
            },
          },
          `Sell one: +${number(LOAN)}`,
        ),
        make(
          'button',
          {
            type: 'button',
            'data-key': 'repay',
            disabled: !city.loans.length || city.coins < LOAN,
            onclick: () => {
              repay(city);
              again();
            },
          },
          `Pay one back: −${number(LOAN)}`,
        ),
      ),
      hasExchange || city.holding ? exchange(game, again) : null,
    ].filter(Boolean);
  },
};

function exchange(game, again) {
  const { city } = game;
  const worth = city.holding * city.course;
  const act = (coins) => () => {
    if (trade(city, coins)) game.sound.effect('coin');
    again();
  };
  const chart = make('canvas', {
    class: 'spark',
    role: 'img',
    'aria-label': `What a coin has been worth: now ${city.course.toFixed(2)}`,
  });
  Object.assign(chart, { width: 240, height: 48 });
  const pen = chart.getContext('2d');
  const most = Math.max(...city.courses, 1);
  pen.fillStyle = '#7ff0b2';
  for (const [index, course] of city.courses.slice(-120).entries())
    pen.fillRect(index * 2, 46 - (course / most) * 44, 2, 2);
  return make(
    'div',
    {},
    make('h3', {}, 'The Exchange'),
    make(
      'p',
      {},
      `One coin is worth ${city.course.toFixed(2)} coins today. What you have there is worth ${number(worth)}.`,
    ),
    chart,
    make(
      'div',
      { class: 'buttons' },
      make(
        'button',
        { type: 'button', 'data-key': 'buy', disabled: city.coins < 1000, onclick: act(1000) },
        'Buy 1,000',
      ),
      make(
        'button',
        { type: 'button', 'data-key': 'sell', disabled: !worth, onclick: act(-Infinity) },
        'Sell it all',
      ),
    ),
    make(
      'p',
      { class: 'note' },
      'Your treasurer asks to have it written down that she said please.',
    ),
  );
}
