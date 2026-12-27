# How it works

*Eminent Damnation* is plain JavaScript. There's nothing to install and nothing to compile, so the file that you read is the file that runs.

## The shape of it

```
content/    everything that's written, drawn or sung
src/
  city/     the city itself, without a screen: land, tools, heat, traffic, growth, money, trouble
  draw/     models made of small cubes, the ground, and the view from above
    models/ every building, car, tree and creature
  ui/       the bars, the trays, the windows, the mouse and the keys
  sound/    the music and the noises, made on the spot
  game.js   joins all of that together
  saves.js  drawers, files and options
test/       tries every tool, and then plays whole cities
```

The important line goes between `src/city/` and everything after it. The city has never heard of a screen. You can run one in a terminal:

```js
import { City } from './src/city/index.js';
const city = new City({ seed: 3 });
for (let day = 0; day < 360; day++) city.day();
city.takeEvents(); // whatever the newspaper would like to know
```

That's why the tests can play 24 years in three seconds.

## The land is a pile of flat lists

[`src/city/land.js`](../src/city/land.js). The map has 16,384 tiles. For each thing that a tile can have, such as a road, a wire or a tree, there's one long list of small numbers, and tile (x, y) is number `y * 128 + x` in all of them. It looks old-fashioned, and it's quick: the computer can run through a whole list in a few thousandths of a second. It's also easy to save.

Heights belong to the *corners* of tiles, and not to the tiles. So two neighbors always agree about the edge between them, and there's never a gap in a hillside.

## A tool makes a plan

[`src/city/tools.js`](../src/city/tools.js). While you drag, nothing is built. The tool only makes a plan: these tiles would change, it would cost so much, and here's the reason if it can't be done. The screen draws the plan. When you let go, `carryOut` does it, and writes down what was there before. That's all that `Z` needs.

**Try it:** add a tool that builds a road with a wire beside it. You only have to write the plan.

## Hellfire is spilled paint

[`src/city/pipes.js`](../src/city/pipes.js). Start at a power plant, and look at its neighbors. Whichever of them can carry hellfire goes on a list. Then do the same for everything on the list, until the list runs out. This is called a *flood fill*, and it's the same thing that a paint program does with a bucket. Everything that's been reached is one network, and its plants serve it from the inside out until they've nothing left. That's why it's the far end of town that goes dark.

## Traffic, backward

[`src/city/traffic.js`](../src/city/traffic.js). Finding the way for every member of the staff would take all day. So it's done from the other end: once, from all of the jobs together, outward over the roads, writing on each piece of road how far it is to the nearest one. After that, nobody has to search. From any front door you go to whichever neighbor has the smaller number.

A crowded road counts as a longer one. So the next time, some of them go another way, as they do.

## One number, two opinions

[`src/city/fields.js`](../src/city/fields.js) and [`src/city/growth.js`](../src/city/growth.js). Nearly the whole game is in one list, called `grim`. Power plants, pits and jams add to it, and gardens take away from it. A home is worse off for it and a pit is better off for it, and that's the only reason why a city has any shape.

Nobody builds houses here. Each empty lot asks, once a month: is it wanted, is there hellfire, is there a road, and is it nice here (or, for a pit, isn't it)? Then it rolls dice.

**Try it:** in `growth.js`, make the damned like what the staff like, and see how long it's still a game.

## A building is a box of cubes

[`src/draw/voxels.js`](../src/draw/voxels.js). There isn't a drawing of any building in here. Each is a recipe in [`src/draw/models/`](../src/draw/models/), such as "a box here, a roof on it, a chimney on that", and it fills a grid with small colored cubes. Then it's photographed once from each of the four sides, and only the photographs are used. The buttons are the same models, and that's why the buttons look like the city.

**Try it:** change a color in `models/lots.js`, and reload.

## From the back to the front

[`src/draw/view.js`](../src/draw/view.js). There's no real depth on the screen. The tiles are simply painted from the back to the front, and whatever's nearer covers what's farther. A large building would cover too much that way, so it's painted in slices, each one with the tile at its foot.

In a large city that takes longer than a frame may. So the picture is painted on a sheet that's a little larger than the window, a few rows at a time, over several frames, while the last finished sheet is on the screen. When you drag the map, the sheet moves at once.

The cars aren't on any list, either. Whether there's a car *here, now* is a sum, made of the road, the clock and how busy it is. The answer travels along the road, and so the car does.

## The advisors don't lie

[`src/city/advice.js`](../src/city/advice.js). Each piece of advice is a question about the city, with a number for how urgent it is. If the answer is yes, somebody says so. They can't be wrong about what they see, although they can be tiresome about it.

## Is it fair?

[`test/planner.js`](../test/planner.js) is a rather dull Commissioner made of a few rules. It builds square blocks, reads the Budget window, and has never seen the map. [`test/balance.test.js`](../test/balance.test.js) has it play on all three terms, and [`test/contracts.test.js`](../test/contracts.test.js) has it win all five contracts. When a price changes and it goes broke, so would you, and we hear about it first.

## A few rules that we keep

- The words are in `content/`, and the sums are in `src/`. A test checks that each knows about the other.
- Nothing is fetched from anywhere, nothing is sent, and nothing is counted.
- Nothing blinks more than three times a second, and everything holds still for whoever asks for less motion.
- Whatever a mouse can do, a keyboard can do.
