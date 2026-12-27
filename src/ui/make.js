// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A short way to make a piece of the page, and to write a number.

/** make('button', { class: 'small', onclick }, 'Yes') */
export function make(tag, options = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(options)) {
    if (value === null || value === undefined || value === false) continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else if (name === 'class') element.className = value;
    else if (name in element && typeof value !== 'string') element[name] = value;
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(
    ...children.flat().filter((child) => child !== null && child !== undefined && child !== false),
  );
  return element;
}

const plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const number = (value) => plain.format(Math.round(value) || 0);
export const signed = (value) => `${value < 0 ? '−' : '+'}${number(Math.abs(value))}`;
export const percent = (value) => `${Math.round(value)}%`;

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const dateOf = (days) => {
  const months = Math.floor(days / 30);
  return `${MONTHS[months % 12]} ${1900 + Math.floor(months / 12)}`;
};

/** "{many} pits" with { many: 4 } is "4 pits". */
export const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (_, name) =>
    typeof values[name] === 'number' ? number(values[name]) : (values[name] ?? ''),
  );

/** A bar that's so full, out of 100. The number's always beside it, so nobody has to go by the color. */
export function meter(value, kind = '') {
  const bar = make('i');
  bar.style.width = `${Math.max(0, Math.min(100, value))}%`;
  return make('span', { class: `meter ${kind}`, 'aria-hidden': 'true' }, bar);
}

export const rows = (...pairs) =>
  make(
    'dl',
    { class: 'rows' },
    ...pairs
      .filter(Boolean)
      .flatMap(([name, value]) => [make('dt', {}, name), make('dd', {}, value)]),
  );
