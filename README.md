# Eminent Damnation

**A Humans & Tax Evasion Adventure**

<p align="center"><img src="art/cover.jpg" alt="The box. A brick-red iron machine, as round as an old stove, stands on four goat’s hooves on a cliff above Hell at dusk, with rivers of lava, two far-off cities and an erupting volcano behind it. It has brass horns that let off steam, and it wears the title, Eminent Damnation, in fat cream letters. Its window looks down on a lamplit city, which an angel of white stone is walking through with a flaming sword. A sign says: Build a City in Hell. Below are a wheel marked Budget, a tap marked Coffee that fills a tin cup, a dial marked Misery that somebody has taped in place, and a lever marked Trouble. A small rabbit with antlers sits beside a stack of copper coins and five keys: a snowflake, a music note, a rubber stamp, a tentacle, and a halo and wings that are nearly worn away." width="520"></p>

Central has given you a piece of Hell, 20,000 coins and a contract. You're to build a city on it. The damned will live there, and they must be miserable, because that's what Central pays for. Your staff will live there too, and they must be content, or they'll go and work for somebody else.

**They all use the same roads.**

*For mature audiences, 18 and up.\**
<sub>\*There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.</sub>

## What it is

It's a city builder: a whole one, of the serious kind, with zones, wires, pipes, taxes, trains, laws, maps, graphs and a newspaper. The jokes are in the city. The controls work.

![A large city in Hell, seen from above at a slant. Purple apartment houses stand on one side, black and red institutions on the other, and between them are shops with awnings, power plants with three chimneys each, a lake of lava, and one very busy road](docs/pictures/city.png)

| | |
|---|---|
| ![Small pits, each with a cauldron, a waiting line or a small red tower](docs/pictures/pits.png) | **The damned** pay by the head, and more if they're unhappier. Put them beside a power plant. If they aren't unhappy enough, they begin to hope, and then they sing |
| ![An angel of white stone, four times as tall as the shops, walking through a shopping street with a sword of green and blue fire](docs/pictures/angel.png) | **Heaven** drops in now and then. It's always quite sure of itself, and it isn't insured |
| ![A small, baggy, pink animal in tears, in a clearing](docs/pictures/squonk.png) | **The shy ones** live here as well. Your money has their faces on one side, and on the other side the part that most witnesses describe. Catch sight of one and you get its coin |

- A map of 128 by 128 tiles, and the city fills your whole window
- 34 things to build and 12 laws to regret, from 1900 to as long as you can stand it
- Five contracts with a deadline, or none at all
- Seven advisors, who look at the city before they speak
- Everything can be taken back with `Z`
- It saves by itself, in five drawers besides, and to a file that you can carry to another computer
- A mouse, a thumb, or a keyboard alone. A screen reader is told what's on every tile
- It's free. There's nothing to buy, no account and no advertising, and nothing about you leaves your browser. The coins can't be bought either. They're only coins in a game

## Play it

```
npm run dev
```

Then open <http://localhost:4600/>. You need [Node](https://nodejs.org/) 22 or newer, and nothing else: there are no packages to install.

The game shows you what to do on your first day. After that there's a [complete walkthrough](docs/WALKTHROUGH.txt), by somebody who has thought about this more than is good for anyone.

## The handbook

![Four pages of the handbook: the brick-red cover; a leather chair alone on a red plain; Lord Aurelian Vex, a pale demon in velvet, on the damned; and Zeb Zipp, a blue demon with a very wide grin, whose chapter on coins has been corrected in ink by the Treasurer](docs/pictures/manual.jpg)

There's a [handbook](manual/damnation-manual.pdf), as there used to be one in the box: forty pages, left in the desk by the last Commissioner. It has your first day in it tile by tile, a chapter by each of the advisors, what everything costs, and the sad history of the chair. There's a [booklet](manual/damnation-manual-booklet.pdf) too, to print, fold and staple. Its prices are read from the game's own files when it's made, so they can't be wrong. The chair is another matter.

![The title, over a city that drifts slowly by](docs/pictures/title.png)

## Read it

This is a real game in plain JavaScript, and it's here so that you can take it apart. Every file does one thing, and says at the top what it is:

| If you've ever wondered… | Read |
|---|---|
| how a computer invents a landscape | [`src/city/terrain.js`](src/city/terrain.js) |
| how a drag of the mouse can show you its price before you let go, and be taken back afterward | [`src/city/tools.js`](src/city/tools.js) |
| how electricity gets through a town | [`src/city/pipes.js`](src/city/pipes.js) |
| how thirty thousand people choose a road, without a list of thirty thousand people | [`src/city/traffic.js`](src/city/traffic.js) |
| why anybody moves in | [`src/city/growth.js`](src/city/growth.js) |
| how you draw a building as little cubes, and photograph it from four sides | [`src/draw/voxels.js`](src/draw/voxels.js) |
| how something nearer covers what's farther | [`src/draw/view.js`](src/draw/view.js) |
| how you test whether a game is *fair* | [`test/contracts.test.js`](test/contracts.test.js) |

[**How it works**](docs/HOW-IT-WORKS.md) goes through it in order, with things to try. The easiest of them is to open [`src/city/catalog.js`](src/city/catalog.js), where everything has its price, and be generous.

## Who did it

By David Singer, for Sunday Protocol Games. Published by **Malebolge Interactive Entertainment**, developed by **Good With Computers**, and funded by **Infernal Obligations Unlimited**. Those three don't exist. AI tools were used in making it.

## License

The code is under the [Apache License 2.0](LICENSE-APACHE-2.0.txt): take it, learn from it, build something. The writing, the pictures, the music and the names are ours, and aren't licensed. [LICENSE.md](LICENSE.md) says which is which.

Copyright 2027 Sunday Protocol Games.
