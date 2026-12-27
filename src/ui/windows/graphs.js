// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The Graphs: how it's been going, for as long as it has been going.

import { make, number } from '../make.js';

// Each has a color and a pattern of its own, and its name at the end of the line, so color is never the only way.
const LINES = [
  ['The staff', '#5fd0c0', [], (row) => row[0]],
  ['The damned', '#ff7fb0', [], (row) => row[1]],
  ['Coins', '#ffd05a', [6, 3], (row) => row[2]],
  ['Misery, %', '#c79bff', [2, 3], (row) => row[3]],
  ['Comfort, %', '#9be08a', [8, 3, 2, 3], (row) => row[4]],
  ['Hope, %', '#9fdcff', [3, 2], (row) => row[6]],
  ['Jammed roads', '#ff9a5a', [10, 4], (row) => row[5]],
];
const shown = new Set([0, 1]);

export const graphs = {
  title: 'Graphs',
  icon: 'graphs',
  isLive: true,
  isWide: true,
  draw(game) {
    const { history, year } = game.city;
    const canvas = make('canvas', {
      class: 'graph',
      role: 'img',
      'aria-label': [...shown]
        .map(
          (which) =>
            `${LINES[which][0]}: ${number(LINES[which][3](history.at(-1) ?? Array(7).fill(0)))} now`,
        )
        .join('. '),
    });
    Object.assign(canvas, { width: 560, height: 270 });
    const pen = canvas.getContext('2d');
    const [left, right, top, bottom] = [8, 440, 14, 244];
    pen.fillStyle = '#1d1220';
    pen.fillRect(0, 0, 560, 270);
    pen.strokeStyle = '#45304a';
    for (let line = 0; line <= 4; line++) {
      const y = Math.round(top + ((bottom - top) * line) / 4) + 0.5;
      pen.beginPath();
      pen.moveTo(left, y);
      pen.lineTo(right, y);
      pen.stroke();
    }
    pen.font = '20px Midway, monospace';
    pen.fillStyle = '#cdb6c4';
    pen.fillText(String(year - Math.round(history.length / 4)), left, 264);
    pen.fillText(String(year), right - 44, 264);
    // Percentages share a scale, and so do people; everything else has its own.
    const people = Math.max(
      100,
      ...history.map((row) => Math.max(shown.has(0) ? row[0] : 0, shown.has(1) ? row[1] : 0)),
    );
    const ends = [];
    for (const which of shown) {
      const [name, color, dash, read] = LINES[which];
      const values = history.map(read);
      const most = name.endsWith('%')
        ? 100
        : which < 2
          ? people
          : Math.max(1, ...values.map(Math.abs));
      const low = Math.min(0, ...values);
      const place = (value) => bottom - ((value - low) / (most - low || 1)) * (bottom - top);
      pen.strokeStyle = color;
      pen.lineWidth = 2;
      pen.setLineDash(dash);
      pen.beginPath();
      for (const [index, value] of values.entries())
        pen.lineTo(left + (index / Math.max(1, values.length - 1)) * (right - left), place(value));
      pen.stroke();
      pen.setLineDash([]);
      if (values.length) ends.push({ y: place(values.at(-1)), text: number(values.at(-1)), color });
    }
    ends.sort((one, other) => one.y - other.y);
    let last = 0;
    for (const { y, text, color } of ends) {
      last = Math.max(y + 6, last + 20);
      pen.fillStyle = color;
      pen.fillText(text, right + 8, last);
    }
    return [
      canvas,
      make(
        'div',
        { class: 'choices keys' },
        ...LINES.map(([name, color], which) => {
          const swatch = make('i', { 'aria-hidden': 'true' });
          swatch.style.background = color;
          return make(
            'button',
            {
              type: 'button',
              'data-key': which,
              'aria-pressed': String(shown.has(which)),
              onclick: () => {
                if (!shown.delete(which)) shown.add(which);
                game.windows.refresh('graphs');
              },
            },
            swatch,
            name,
          );
        }),
      ),
    ];
  },
};
