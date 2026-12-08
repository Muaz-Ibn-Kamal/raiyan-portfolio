/**
 * Fades the story panels, hero, hint and credits in and out with scroll progress.
 */
import { clamp } from '../utils/math.js';

export function createPanels({ panels, hero, hint, credits }) {
  const items = panels.map((el) => ({ el, step: Number(el.dataset.step), shown: null }));

  function update(cur) {
    hero.style.opacity = String(clamp(1 - cur * 2.2));
    hint.style.opacity = String(clamp(1 - cur * 4));
    credits.classList.toggle('on', cur > 4.6);

    for (const it of items) {
      const o = clamp(1 - Math.abs(cur - it.step) * 2.4);
      it.el.style.opacity = String(o);
      const shown = o > 0.02;
      if (shown !== it.shown) {
        it.shown = shown;
        it.el.style.visibility = shown ? 'visible' : 'hidden';
      }
      it.el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
    }
  }

  return { update };
}
