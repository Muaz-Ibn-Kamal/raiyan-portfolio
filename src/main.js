/**
 * Entry point.
 *
 * The page is fully readable without JavaScript or WebGL (static layout).
 * When WebGL is available we add `html.gl`, lazy-load three.js and the car,
 * and switch to the fixed 3D scroll stage. Any failure falls back to the
 * static layout.
 */
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';

import { canUseWebGL, prefersReducedMotion } from './utils/env.js';
import { createSteps } from './ui/steps.js';
import { createPanels } from './ui/panels.js';
import { createPaintPicker } from './ui/paint.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;

function fallback(reason) {
  if (reason) console.warn('[portfolio] 3D disabled:', reason);
  root.classList.remove('gl', 'loading');
  for (const el of document.querySelectorAll('.panel, #hero, #hint')) el.removeAttribute('style');
  window.scrollTo(0, 0);
}

async function start() {
  if (!canUseWebGL()) return fallback('WebGL not available');

  const reducedMotion = prefersReducedMotion();
  root.classList.add('gl', 'loading');

  const steps = createSteps({ nav: $('#steps'), track: $('#track'), reducedMotion });
  const panels = createPanels({
    panels: [...document.querySelectorAll('.panel')],
    hero: $('#hero'),
    hint: $('#hint'),
    credits: $('.credits'),
  });
  const loader = $('#loader');
  panels.update(steps.getProgress());
  steps.update(steps.getProgress());

  try {
    const { createExperience } = await import('./scene/experience.js');
    const exp = await createExperience({
      canvas: $('#gl'),
      tip: $('#tip'),
      reducedMotion,
      getProgress: steps.getProgress,
      goTo: steps.goTo,
      onLoadProgress: (p) => loader.style.setProperty('--p', `${Math.round(p * 100)}%`),
      onFrame: (cur) => {
        panels.update(cur);
        steps.update(cur);
      },
      onContextLost: () => fallback('WebGL context lost'),
    });
    createPaintPicker($('#paint'), exp.setPaint);
    root.classList.remove('loading');
  } catch (err) {
    console.error(err);
    fallback('could not start the 3D scene');
  }
}

start();
