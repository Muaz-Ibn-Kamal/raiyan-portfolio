/**
 * Right-edge section navigation and scroll <-> step mapping.
 */
import { STEPS } from '../config.js';
import { clamp } from '../utils/math.js';

export function createSteps({ nav, track, reducedMotion }) {
  const last = STEPS.length - 1;

  /** Pixels of scroll per step. */
  const unit = () => Math.max(1, (track.offsetHeight - window.innerHeight) / last);

  const getProgress = () => clamp(window.scrollY / unit(), 0, last);

  const goTo = (i) =>
    window.scrollTo({ top: Math.round(i * unit()), behavior: reducedMotion ? 'auto' : 'smooth' });

  const buttons = STEPS.map((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', name);
    b.title = name;
    b.addEventListener('click', () => goTo(i));
    nav.appendChild(b);
    return b;
  });

  let active = -1;
  function update(cur) {
    const i = Math.round(cur);
    if (i === active) return;
    active = i;
    buttons.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }

  // Keyboard: PageUp/PageDown/arrow keys snap between steps.
  window.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select, button, a, [contenteditable]')) return;
    const keys = { PageDown: 1, ArrowDown: 1, ' ': 1, PageUp: -1, ArrowUp: -1 };
    let dir = keys[e.key];
    if (e.key === ' ' && e.shiftKey) dir = -1;
    if (e.key === 'Home') return goTo(0);
    if (e.key === 'End') return goTo(last);
    if (!dir) return;
    e.preventDefault();
    goTo(clamp(Math.round(getProgress()) + dir, 0, last));
  });

  return { getProgress, goTo, update };
}
