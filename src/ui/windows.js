// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The windows. Each kind is a function that's given the game and draws what goes inside; this looks after the frame,
// the title, dragging it about, and closing it. There's room for several at once.

import { make } from './make.js';
import { iconFor } from './icons.js';

export class Windows {
  #open = new Map();
  #top = 10;

  constructor(game, root, kinds) {
    Object.assign(this, { game, root, kinds });
  }

  isOpen(id) {
    return this.#open.has(id);
  }

  toggle(id) {
    if (this.isOpen(id)) this.close(id);
    else this.open(id);
  }

  open(id, about = null) {
    const kind = this.kinds[id];
    const already = this.#open.get(id);
    if (already) {
      already.about = about ?? already.about;
      this.#raise(already);
      this.#draw(already);
      return already;
    }
    const heading = make('h2', { id: `window-${id}` });
    const body = make('div', { class: 'body' });
    const close = make(
      'button',
      { type: 'button', class: 'close', 'aria-label': 'Close', onclick: () => this.close(id) },
      '×',
    );
    const bar = make('header', {}, kind.icon ? iconFor(kind.icon, 32, 32) : null, heading, close);
    const frame = make(
      'section',
      {
        class: `window ${id} ${kind.isWide ? 'wide' : ''}`,
        role: 'dialog',
        'aria-labelledby': `window-${id}`,
        tabindex: '-1',
      },
      bar,
      body,
    );
    const shown = { id, kind, frame, body, heading, about, from: document.activeElement };
    frame.addEventListener('pointerdown', () => this.#raise(shown));
    this.#drag(bar, frame);
    this.root.append(frame);
    this.#open.set(id, shown);
    this.#draw(shown);
    this.#raise(shown);
    this.#place(shown);
    frame.focus({ preventScroll: true });
    this.game.sound.effect(id === 'paper' ? 'paper' : 'tick');
    kind.opened?.(this.game);
    return shown;
  }

  close(id) {
    const shown = this.#open.get(id);
    if (!shown) return;
    this.#open.delete(id);
    shown.kind.closed?.(this.game);
    const hadFocus = shown.frame.contains(document.activeElement);
    shown.frame.remove();
    if (hadFocus)
      (shown.from?.isConnected ? shown.from : this.game.view.canvas).focus({ preventScroll: true });
  }

  /** The one in front. Gives back whether there was one. */
  closeTop() {
    const all = [...this.#open.values()].filter(({ kind }) => !kind.isFixed);
    if (!all.length) return false;
    this.close(all.reduce((top, one) => (one.at > top.at ? one : top)).id);
    return true;
  }

  closeAll() {
    for (const id of [...this.#open.keys()]) this.close(id);
  }

  /** After a month, or whenever something has changed. Whatever somebody's in the middle of using is left alone. */
  refresh(...ids) {
    for (const shown of this.#open.values())
      if ((!ids.length && shown.kind.isLive) || ids.includes(shown.id)) this.#draw(shown);
  }

  #draw(shown) {
    const { body, heading, kind, about, frame } = shown;
    const { scrollTop } = body;
    const used = document.activeElement;
    // A slider that's being dragged mustn't be taken out from under the finger.
    if (body.contains(used) && used.matches('input[type=range]:active, input[type=text], textarea'))
      return;
    const mark = body.contains(used) ? used.dataset.key : null;
    heading.textContent =
      typeof kind.title === 'function' ? kind.title(this.game, about) : kind.title;
    body.replaceChildren(...[kind.draw(this.game, about, frame)].flat().filter(Boolean));
    body.scrollTop = scrollTop;
    if (mark) body.querySelector(`[data-key="${mark}"]`)?.focus({ preventScroll: true });
  }

  #raise(shown) {
    shown.at = ++this.#top;
    shown.frame.style.zIndex = this.#top;
  }

  #place({ frame, kind }) {
    if (matchMedia('(max-width: 720px)').matches) return;
    const { offsetWidth: w, offsetHeight: h } = frame;
    const [ww, wh] = [innerWidth, innerHeight];
    const many = this.#open.size - 1;
    const [x, y] = kind.isMiddle
      ? [(ww - w) / 2, Math.max(52, (wh - h) / 2)]
      : [ww - w - 16 - many * 26, 62 + many * 30];
    frame.style.left = `${Math.max(8, Math.round(x))}px`;
    frame.style.top = `${Math.max(48, Math.round(Math.min(y, wh - h - 8)))}px`;
  }

  #drag(bar, frame) {
    bar.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button') || matchMedia('(max-width: 720px)').matches) return;
      const [x, y] = [event.clientX - frame.offsetLeft, event.clientY - frame.offsetTop];
      bar.setPointerCapture(event.pointerId);
      const move = ({ clientX, clientY }) => {
        frame.style.left = `${Math.max(60 - frame.offsetWidth, Math.min(innerWidth - 60, clientX - x))}px`;
        frame.style.top = `${Math.max(0, Math.min(innerHeight - 44, clientY - y))}px`;
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener(
        'lostpointercapture',
        () => bar.removeEventListener('pointermove', move),
        { once: true },
      );
    });
  }
}
