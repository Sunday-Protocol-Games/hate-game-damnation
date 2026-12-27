// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The advisors: seven demons who are paid to be right. Everything here is true of the city when it's said, because
// src/city/advice.js looks first; a word in braces is a number from there.

export const advisors = {
  finance: {
    name: 'Philomena Ledger',
    post: 'Treasurer',
    hello: 'I have looked at the figures, Commissioner, and the figures have looked at me.',
  },
  heat: {
    name: 'Big Cinder',
    post: 'Chief Stoker',
    hello: 'Fires in, pipes warm, nobody on ice. Ask me tomorrow.',
  },
  roads: {
    name: 'Mags Culvert',
    post: 'Roads and Trains',
    hello:
      'If it moves, it is mine, and if it does not move, it is also mine, and it is in the left lane.',
  },
  staff: {
    name: 'Dot Bramble',
    post: 'Staff Welfare',
    hello: 'They are good people, the staff. Most of them have remembered my birthday.',
  },
  torment: {
    name: 'Lord Aurelian Vex',
    post: 'Director of Torment',
    hello: 'Suffering is a craft. Anybody can do fire.',
  },
  morale: {
    name: 'Osric Sigh',
    post: 'Office of Discouragement',
    hello: 'Good morning. It will wear off.',
  },
  coins: {
    name: 'Zeb Zipp',
    post: 'Vice President of the Future',
    hello: 'So glad you came by! Have you got a minute, and all of your savings?',
  },
};

export const advice = {
  // Philomena
  broke:
    'We owe money, and we do not have it. Raise a tax by a point or two, trim a department, or sell a certificate. Central will send somebody else after {left} more months of this.',
  losing:
    'We lose {net} coins a month. At that rate, the drawer is empty in {months} months. Growing usually cures it, if we grow something that pays: {best}.',
  hoarding:
    'We have {coins} coins doing nothing. I find it beautiful, but a city is worth more than a pile.',
  certificates:
    'We owe on {many} certificates, and the interest is {interest} coins a month. Pay back the dearest first; the window does that by itself.',
  taxhigh:
    'Taxes on {zone} are {rate} percent. Above 7, fewer of them come, and those who are here sulk.',
  taxlow:
    'Taxes on {zone} are {rate} percent. We could ask for 7, and nobody would write to the paper.',
  exchange:
    'You have {coins} coins in the Exchange. I would like it written down that I said please.',
  moneyfine:
    'We take in more than we spend: {net} coins a month. I do not say "well done", because it makes people relax.',
  // Big Cinder
  noheat:
    'Nobody has hellfire yet. Build a Brimstone Burner by the pits, and run a wire to the zones.',
  heatshort:
    'We burn {wanted} and make {made}. The far end of the wire is dark. We need another plant.',
  heatsoon:
    'We burn {wanted} out of {made}. That is nearly all of it. Build before you need it, not after.',
  dark: '{many} buildings have no hellfire. If there is enough of it, then a wire is missing: look at the Hellfire map.',
  nostokers:
    "We have no Stokers' Station, and {staff} staff. When the cold comes, it goes from house to house.",
  heatfine: 'We burn {wanted} and make {made}. Warm enough to complain about.',
  // Mags
  noroad:
    'There is no road from the zones to the edge of the map, so no buses, so no damned. Join it up.',
  jams: '{many} stretches of road are jammed. Give them a second way round, or a depot, or a train.',
  lost: '{many} homes and shops cannot get to work, or work cannot get to them. A lot has to be within 3 tiles of a road, and the drive has to be under 70 tiles.',
  roadsunpaid: 'You have cut the roads to {paid} percent. I can hear the potholes from here.',
  trains:
    '{riders} percent of the staff take the train. Each one of those is a car that I never have to meet.',
  roadsfine: 'Traffic is moving. I do not know why, and I would rather that nobody touched it.',
  // Dot
  needhomes: 'There are more jobs than demons to do them. Zone more Quarters, somewhere pleasant.',
  needjobs: 'There are more demons than jobs. Zone some Trade, or more Torment.',
  unhappy: 'The staff are at {comfort} percent. What bothers them most is {why}.',
  nocoffee:
    '{many} homes have no coffee. It is only a pipe, Commissioner, but it is the difference between a house and a home with somebody shouting in it.',
  coffeeshort: 'We drink {wanted} cups and make {made}. The last street gets brown water.',
  staffhappy: 'The staff are at {comfort} percent, and somebody has started a choir.',
  // Vex
  needpits:
    '{queue} of the damned are standing at the gate. Central pays a tenth for standing. Zone Torment, and I shall do the rest.',
  nopits: 'We have no pits, Commissioner. I have been introducing myself to the shrubs.',
  soft: 'The damned are at {misery} percent misery, which is a mild cruise. Pits like it grim: put a Long Line among them, or whatever is worse and in the shops this year, and move them away from the gardens.',
  shorthanded:
    'There are not enough staff to go round, so in half of my pits they are tormenting themselves, and going easy.',
  miserable: 'Misery is at {misery} percent. One of them wept on my cuff. I have had it framed.',
  // Osric
  hope: 'Hope is at {hope} percent. When one pit gets to a hundred, they sing, and then they leave. Build an Office of Discouragement near them.',
  worsthope:
    'The pit at the sign of the "{where}" side is at {hope} percent hope. I give it a month.',
  nohope:
    'Hope is at {hope} percent. I would say that I am pleased, but it would be the thin end of something.',
  // Zeb
  noexchange:
    'We could have an Exchange! You put coins in, and what comes out is ALSO coins. Do you see?',
  hold: 'It is down {down} percent, which is only a loss if you look. Never look! Buy more!',
  up: 'It is up {up} percent! Never sell! I sold a kidney! It was not mine!',
  flat: 'A coin is worth {course} coins today. Think about that. No, do not think about it.',
  minehungry:
    'The Mine is burning {burns} of our hellfire to dig up {coins} coins a month. We are EARLY.',
};
