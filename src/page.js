// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The front page, and the beginning of everything.

import { Game } from './game.js';
import { AUTO } from './saves.js';

await document.fonts.load('20px Midway').catch(() => {});
const game = new Game();
const on = (id, does) => document.getElementById(id).addEventListener('click', does);
on('continue', () => game.load(AUTO));
on('new', () => game.windows.open('newCity'));
on('contracts', () => game.windows.open('contracts'));
on('open', () => game.windows.open('saved'));
on('more', () => game.windows.open('help'));
on('settings', () => game.windows.open('options'));
game.toTitle();
// For anybody with the console open. This is a teaching tool.
globalThis.game = game;
