// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Where a new city can be built, and what's asked of it. What counts as having done it is in src/city/goals.js.

export const names = [
  'New Perdition',
  'Brimley',
  'Lower Regret',
  'Port Remorse',
  'Ashford',
  'Wailing Heights',
  'Sulphur Springs',
  'Dreadham',
  'Upper Remand',
  'Lake Contrition',
  'Mount Umbrage',
  'Fort Malaise',
  'Pitlochry Falls',
  'Grudge Harbor',
  'Scorchester',
  'East Agony',
];

export const shapes = { lakes: 'Lakes', river: 'A river', coast: 'A coast', plain: 'Dry land' };

export const terms = {
  easy: {
    name: 'Generous',
    says: '20,000 coins, Central pays a quarter more, and things go wrong half as often.',
  },
  fair: { name: 'Fair', says: '12,000 coins, and what is written in the contract.' },
  hard: {
    name: 'Standard',
    says: '10,000 coins, all of them borrowed, and Central pays less. This is what everybody else got.',
  },
};

export const firstDay = {
  title: 'Your first day',
  intro:
    'Central has given you a piece of Hell and some coins. Three things to know: the staff want to be happy, the damned must not be, and they all use the same roads.',
  steps: {
    torment: [
      'Zone some Torment',
      'Open Zones and drag a block of light Torment beside the road, about 6 by 4. This is where the damned go, and Central pays you for each one who is properly miserable.',
    ],
    burner: [
      'Build a Brimstone Burner',
      'Open Hellfire. It is grim, and pits like that, so put it on the same side as the Torment.',
    ],
    wire: [
      'Join it up',
      'Zones pass hellfire along by themselves, but roads do not. If the burner does not touch the zone, drag a wire from one to the other, across the road if you have to.',
    ],
    quarters: [
      'Zone some Quarters',
      'Every nine of the damned need somebody to see to them. Zone light Quarters on the other side of the road, a good way from the burner, 10 tiles or more. Bring them a wire.',
    ],
    trade: [
      'Zone some Trade',
      'A small block of shops, between the two. The staff need somewhere to spend it.',
    ],
    go: [
      'Let time pass',
      'Press play, or the space bar. The first of them come within a month or two. The three bars at the top show what is wanted: Q, T and D, for Quarters, Trade and the Damned.',
    ],
    coffee: [
      'Bring them coffee',
      'Build a Roaster, give it hellfire, and lay a pipe from it along the homes. It is underground, so roads are no trouble. Homes with coffee are happier, and tall buildings need it.',
    ],
    grim: [
      'Make it worse',
      "For the damned, that is. Put a Long Line in among the pits, touching one so that it has hellfire, and watch the misery go up, and Central's money with it.",
    ],
    advisors: [
      'Ask somebody',
      'Open Advisors. They look at the city before they speak, so what they tell you is true, and most urgent first.',
    ],
  },
  done: 'That is all there is to it, and it takes about a hundred and fifty years. Watch the three bars, keep the staff away from the smoke, and build the next power plant before you need it.',
};

export const scenarios = {
  backlog: {
    name: 'The Backlog',
    says: 'Somebody in Central lost a folder in 1911, and has found it. There are 9,000 of the damned at your gate, and they have begun to make friends.',
    goal: 'Hold 20,000 of the damned, at 70 percent misery or more, before the end of 1930.',
  },
  cold: {
    name: 'A Cold Contract',
    says: 'The last Commissioner signed something without reading the climate clause. It freezes here, and it will go on freezing.',
    goal: 'Have a staff of 5,000 before the end of 1940.',
  },
  founder: {
    name: 'The Founder Has Left',
    says: 'He had a wonderful idea about coins. What is left is a Mine, an Exchange, ten certificates and a very good chair.',
    goal: 'Pay back all ten certificates before the end of 1955.',
  },
  river: {
    name: 'Both Sides of the River',
    says: 'There is one river, it is on fire, and Central wants the damned on the east bank and the staff on the west, for the brochure.',
    goal: 'Have a staff of 3,000 west of the river, and 6,000 of the damned east of it, before the end of 1950.',
  },
  modern: {
    name: 'Modern Times',
    says: 'It is 1995. Humans have thought of everything, and all of it is on offer from the first day.',
    goal: 'Have a staff of 20,000, and 80 percent misery among at least 40,000 of the damned, before the end of 2030.',
  },
};
