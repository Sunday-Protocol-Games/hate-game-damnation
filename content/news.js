// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// The *Daily Affliction*. {city} is the city's name, {what} is the building or the creature, and {coins} is a number.
// Whatever has several headlines gets one of them at random.

export const paper = {
  name: 'The Daily Affliction',
  motto: 'All the news, and then some more of it',
};

export const news = {
  sighting: [
    'Something seen {where}',
    'Resident points at something {where}',
    'Was that {what}? Reports from {where}',
  ],
  spotted: [
    '{what} seen, and it was looking the other way: Commissioner is sent its coin, and {coins} more',
    'Mint confirms {what}; the album gains a page, and the city {coins} coins',
  ],
  seenAgain: ['{what} seen again; {coins} coins, and it would like its privacy'],
  blank: [
    'Mint sends Commissioner a blank coin, and a letter to say that it is not blank: {coins} coins enclosed',
  ],
  honor: [
    'Central is pleased: city may now build {what}',
    'A letter from Central, and it is not a bill: {what} approved',
  ],
  empty: [
    '{what} stands empty; neighbors describe the last tenant as "gone"',
    'To let: {what}, some smoke damage, all of it intended',
  ],
  broke: [
    'City is out of coins; founder last seen walking into the woods',
    'Treasury empty: treasurer opens drawer to show reporters',
  ],
  lastWarning: ['Central writes to Commissioner about the money, using the first name'],
  dismissed: ['Central sends a chair for the next Commissioner'],
  crash: [
    'Coin falls four-fifths by lunch; experts say it is healthy',
    'Exchange closes early so that everybody can hold on to something',
  ],
  cold: [
    'It is FREEZING on the {side} side: stokers asked to hurry',
    'Hell freezes over, in part; many promises come due',
  ],
  angel: [
    'ANGEL in the {side} district; says it is "only here to help"',
    'Very bright person walks through building, and does not apologize',
  ],
  angelGone: [
    'Angel leaves, having written everything down',
    'Angel called home; leaves a pamphlet and a hole',
  ],
  hope: [
    'OUTBREAK OF HOPE in a {side} pit: singing heard',
    'Damned soul describes evening as "nice"; ward sealed',
  ],
  audit: [
    'Auditors at the gate: three of them, and a trolley',
    'Audit announced; every department finds its other folder',
  ],
  fined: [
    'Auditors find a department living on less than 70 percent, and fine the city {coins} coins',
  ],
  passed: ['Books in order; auditors shaken, and leave {coins} coins'],
  kraken: [
    'Something from the lava has eaten part of the {side} shore; it is described as "a baby"',
  ],
};

/** For a month when nothing happened. */
export const filler = [
  'Weather: hot, turning hotter, with a chance of a colleague saying so',
  'Local pit wins ribbon for hopelessness, third year running',
  'Letters: "Why is the line for complaints shorter than it was?"',
  'Imp, 9, finishes homework; school asks who helped',
  'Lost: one trident, sentimental value, slightly used on an uncle',
  'Clubs: the Pessimists did not expect to meet on Thursday, and were right',
  'Choir seeks a bass; must be able to rumble',
  'Commuter arrives home; asks what year it is',
  'Restaurant review: the soup was hot, but then so was the menu',
  'Study finds that nine demons in ten would rather not be in a study',
  'Bandstand to have a band',
  'Pothole named after Commissioner; naming party falls in',
  'Correction: yesterday was not Thursday, and we regret the parade',
  'Hellhound found; answers to three names, and to all three at once',
  'Retired stoker, 900, puts success down to "standing near things"',
  'For sale: treadmill, never went anywhere',
  'Crossword: 7 letters, "without end". Same as last week',
  'Damned soul asks to speak to the manager; manager was in the next cauldron',
  'Fashion: this year, the pitchfork is worn on the left',
  'Obituaries: none, as usual',
  'City {city} twinned with a town in Ohio, which has not been told',
  'Coffee "adequate", says panel, with their eyes very wide',
];

/** What humans have thought of, by year. Each of these opens something in the catalog, or is only sad. */
export const inventions = {
  1903: 'Humans fly; first bag lost the same afternoon',
  1912: 'Humans discover the seaside: Lava Beach now on offer',
  1915: 'Correspondence courses: Night College now on offer',
  1920: 'Lava Tap now on offer. Also: a coin mine, says a man with a very good haircut',
  1921: 'Humans put a number on the front of the bus: depots now on offer',
  1925: 'Hellhound Park now on offer, following a petition signed with three paws',
  1926: 'Humans perfect the public address system: Loudspeaker now on offer',
  1929: 'Exchange opens; what could go wrong, asks poster',
  1935: 'Arena now on offer. Team to follow',
  1937: 'Oklahoma grocer invents the shopping cart: Cart Yard now on offer',
  1950: 'Office managers discover the standing meeting that is held sitting: Perpetual Meeting now on offer',
  1961: 'Italian machine makes coffee too small to share: Espresso Works now on offer',
  1962: 'Hold music patented: somebody had to. Pavilion now on offer',
  1977: 'Leaf blowers go on sale: rakes "stunned". Range now on offer',
  1987: 'Humans can now make slides at home. Slide Theater now on offer',
  1995: 'Humans may now comment on things. Comment Thread now on offer',
  1999: 'Please choose a new password: Bureau now on offer',
  2006: 'Everybody has been copied on this: Reply-All Exchange now on offer',
  2050: 'Commissioner thanked for 150 years of service, and asked to stay on',
};
