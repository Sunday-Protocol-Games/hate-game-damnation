// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Looking at something: what it is, how it's doing, and what it would like.

import { buildings, lots, reasons } from '../../../content/buildings.js';
import { inspect } from '../../city/advice.js';
import { catalog } from '../../city/catalog.js';
import { under } from '../../city/fields.js';
import { DENSE } from '../../city/land.js';
import { heatFrom } from '../../city/pipes.js';
import { portraitOf } from '../icons.js';
import { make, meter, number, percent, rows } from '../make.js';

const ZONES = ['', 'quarters', 'trade', 'torment'];
const yes = (is) => (is ? 'Yes' : 'No');

export const nameOf = ({ kind, size, grade }) =>
  buildings[kind]?.name ?? capital(lots[kind][size][grade]);
const capital = (text) => text[0].toUpperCase() + text.slice(1);

/** What's wrong with a lot, in the order that it ought to be put right. */
export function complaints(city, building) {
  const { kind, isEmpty, lit, frozen, commute, isIn, awake, sings } = building;
  const said = [];
  if (sings)
    said.push(
      'They are singing. Every month some of them leave, until somebody from Discouragement has a word.',
    );
  if (frozen) said.push('It is frozen solid. The stokers will get to it, if there are any near.');
  if (!lit && !frozen)
    said.push('It has no hellfire. Either a wire is missing or there is not enough to go round.');
  if (building.door < 0) said.push('It is more than 3 tiles from a road.');
  else if (kind === 'torment' && !isIn)
    said.push('The road here does not lead to the edge of the map, so nobody can be brought in.');
  else if (kind === 'quarters' && commute < 0) said.push('There is no work within reach.');
  else if (kind === 'trade' && commute < 0) said.push('No customer can get here.');
  const grim = under(city.grim, building);
  if (kind === 'quarters') {
    if (grim > 25) said.push('It is grim here, and they mind.');
    if (!awake) said.push('They would like coffee.');
    if (commute > 30) said.push('It is a long drive to work.');
  }
  if (kind === 'torment' && building.misery < 50)
    said.push('They are not miserable enough. Something grim nearby would do it.');
  if (kind === 'torment' && building.hope > 60) said.push('They have begun to hope.');
  if (isEmpty)
    said.push(
      city.demand[kind] > 5
        ? 'It is empty, but there is a demand for it. If nothing is wrong, somebody will move in.'
        : 'It is empty, and nobody is looking for one just now.',
    );
  return said;
}

export const look = {
  title: (game, { x, y }) => {
    const { building, lava, road, rail, zone } = inspect(game.city, x, y);
    if (building) return nameOf(building);
    if (road) return lava ? 'Bridge' : 'Road';
    if (rail) return 'Track';
    if (zone) return `${lots[ZONES[zone % DENSE]].name}, ${zone > DENSE ? 'dense' : 'light'}`;
    return lava ? 'Lava' : 'Open ground';
  },
  icon: 'look',
  isLive: true,
  draw(game, { x, y }) {
    const { city } = game;
    const seen = inspect(city, x, y);
    const { building } = seen;
    if (!building) return ground(city, seen);
    const { kind, pop, grade, size } = building;
    const facts = catalog[kind];
    const light = building.isEmpty ? 'empty' : building.lit ? 'lit' : 'unlit';
    const picture = make('div', { class: 'picture' }, portraitOf(building, light));
    const bar = (value, tone) =>
      make('span', { class: 'bar' }, meter(value, tone), make('b', {}, percent(value)));
    if (facts) {
      const heat = heatFrom(city, building);
      const { does, says } = buildings[kind];
      return [
        picture,
        make('p', {}, does),
        make('q', {}, says),
        rows(
          heat ? ['Makes hellfire', number(heat)] : null,
          facts.cups
            ? [
                'Makes coffee',
                building.lit ? `${number(facts.cups)} cups` : 'None: it has no hellfire',
              ]
            : null,
          facts.burns ? ['Has hellfire', yes(building.lit)] : null,
          facts.drinks ? ['Has coffee', yes(building.awake)] : null,
          facts.reach ? ['Reaches', `${facts.reach} tiles`] : null,
          kind === 'tower' ? ['Holds', number(pop)] : null,
          ['Upkeep', `${number(facts.upkeep)} a month`],
        ),
      ];
    }
    const wrong = complaints(city, building);
    return [
      picture,
      rows(
        [kind === 'torment' ? 'The damned' : kind === 'quarters' ? 'Staff' : 'Jobs', number(pop)],
        kind === 'torment'
          ? ['Misery', bar(building.misery, 'pink')]
          : ['Comfort', bar(building.comfort, 'green')],
        kind === 'torment' ? ['Hope', bar(building.hope, 'blue')] : null,
        ['Grade', `${grade + 1} of 3${size > 1 ? `, ${size} by ${size}` : ''}`],
        ['Hellfire', yes(building.lit)],
        ['Coffee', yes(building.awake)],
        kind === 'quarters' && building.commute >= 0
          ? ['Drive to work', `${Math.round(building.commute)} tiles`]
          : null,
      ),
      wrong.length
        ? make('ul', { class: 'wrong' }, ...wrong.map((line) => make('li', {}, line)))
        : make(
            'p',
            { class: 'note' },
            kind === 'torment'
              ? 'They have no complaints that they would dare to make.'
              : 'No complaints.',
          ),
    ];
  },
};

function ground(city, seen) {
  const zone = ZONES[seen.zone % DENSE];
  const missing = [];
  if (seen.zone) {
    if (!seen.isNear) missing.push('It needs a road within 3 tiles.');
    if (!seen.isHot) missing.push('It needs hellfire: a wire, or a zone beside it that has some.');
    if (seen.zone > DENSE && !seen.isWet) missing.push('To grow tall it needs coffee.');
    if (seen.isNear && seen.isHot && city.demand[zone] <= 0)
      missing.push(`Nobody wants more ${lots[zone].name} just now.`);
    if (!missing.length) missing.push('Nothing is missing. Somebody will turn up.');
  }
  return [
    seen.sign ? make('p', { class: 'signpost' }, seen.sign) : null,
    rows(
      [
        'Grim',
        seen.grim > 60
          ? `Very (${seen.grim})`
          : seen.grim > 20
            ? `Rather (${seen.grim})`
            : seen.grim < -12
              ? `Pleasant (${seen.grim})`
              : 'No',
      ],
      [
        'What the staff would pay',
        seen.value > 95 ? 'A lot' : seen.value > 55 ? 'Something' : 'Very little',
      ],
      seen.road
        ? [
            'Traffic',
            seen.traffic > 110
              ? 'Jammed'
              : seen.traffic > 50
                ? 'Busy'
                : seen.traffic > 4
                  ? 'Moving'
                  : 'None',
          ]
        : null,
      ['Hellfire', yes(seen.isHot)],
      ['Coffee', yes(seen.isWet)],
      ['Height', String(seen.height)],
    ),
    missing.length
      ? make('ul', { class: 'wrong' }, ...missing.map((line) => make('li', {}, line)))
      : null,
  ].filter(Boolean);
}

/** One sentence about a tile, for whoever is listening. */
export function sentence(city, x, y) {
  const seen = inspect(city, x, y);
  const { building } = seen;
  const parts = [];
  if (building) {
    parts.push(nameOf(building));
    if (building.pop)
      parts.push(
        `${number(building.pop)} ${building.kind === 'torment' ? 'damned' : building.kind === 'quarters' ? 'staff' : 'jobs'}`,
      );
    if (building.isEmpty) parts.push('empty');
    if (!building.lit) parts.push('no hellfire');
  } else {
    if (seen.lava) parts.push('lava');
    if (seen.road) parts.push(seen.lava ? 'bridge' : 'road');
    if (seen.rail) parts.push('track');
    if (seen.zone)
      parts.push(
        `${lots[ZONES[seen.zone % DENSE]].name}, ${seen.zone > DENSE ? 'dense' : 'light'}, nothing built`,
      );
    if (seen.tree) parts.push('thorn trees');
    if (seen.rubble) parts.push('rubble');
    if (!parts.length) parts.push('open ground');
    if (seen.wire) parts.push('wire');
  }
  return `${parts.join(', ')}. Column ${x + 1}, row ${y + 1}, height ${seen.height}.`;
}
export { reasons };
