/**
 * Paint colour picker (radio group). The choice is remembered in localStorage.
 */
import { PAINTS } from '../config.js';
import { store } from '../utils/env.js';

const KEY = 'rafi-portfolio:paint';

export function createPaintPicker(root, onChange) {
  const saved = Number(store.get(KEY));
  let current = Number.isInteger(saved) && PAINTS[saved] ? saved : 0;

  const buttons = PAINTS.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', p.name);
    b.title = p.name;
    const dot = document.createElement('span');
    dot.style.setProperty('--c', p.color);
    b.appendChild(dot);
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (current + d + PAINTS.length) % PAINTS.length;
      select(n);
      buttons[n].focus();
    });
    root.appendChild(b);
    return b;
  });

  function select(i) {
    current = i;
    buttons.forEach((b, k) => {
      b.setAttribute('aria-checked', String(k === i));
      b.tabIndex = k === i ? 0 : -1;
    });
    store.set(KEY, String(i));
    onChange(PAINTS[i].color);
  }

  select(current);
}
