/**
 * The 3D experience: wires stage, car, road and picking to the scroll position
 * and runs the frame loop. Loaded lazily by main.js so the page text appears
 * before three.js arrives.
 */
import { createStage } from './stage.js';
import { createRoad } from './road.js';
import { loadCar } from './car.js';
import { createPicking } from './picking.js';
import { MODEL_URL, TIMELINE as K } from '../config.js';
import { keyframe } from '../utils/math.js';

const INTRO_MS = 1800;

/**
 * @param {object} o
 * @param {HTMLCanvasElement} o.canvas
 * @param {HTMLElement} o.tip
 * @param {() => number} o.getProgress   current scroll position in steps (0..5)
 * @param {(step:number) => void} o.goTo
 * @param {(p:number) => void} o.onLoadProgress
 * @param {(cur:number) => void} o.onFrame  UI update hook
 * @param {boolean} o.reducedMotion
 */
export async function createExperience(o) {
  const { renderer, scene, camera } = createStage(o.canvas);
  const road = createRoad(scene);
  const rig = await loadCar(MODEL_URL, o.onLoadProgress);
  scene.add(rig.car);

  createPicking({ canvas: o.canvas, camera, targets: rig.pickables, tip: o.tip, onPick: o.goTo });

  // Compile shaders up front so the first scroll doesn't stutter.
  renderer.compile(scene, camera);

  const reduce = o.reducedMotion;
  let cur = o.getProgress();
  let prev = cur;
  let spin = 0;
  let last = performance.now();
  const t0 = last;
  let running = true;

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    // Smoothly chase the scroll position.
    const target = o.getProgress();
    cur += (target - cur) * (reduce ? 1 : 1 - Math.pow(0.0015, dt));
    const delta = cur - prev;
    prev = cur;

    // Intro: the car drives in from the left once the model is ready.
    const intro = reduce ? 1 : Math.min(1, (now - t0) / INTRO_MS);
    const introEase = 1 - Math.pow(1 - intro, 3);
    const x = keyframe(K.x, cur) - 22 * (1 - introEase);

    const idle = reduce ? 0 : 1;
    const car = rig.car;
    car.position.x = x;
    car.position.y = Math.sin(now / 700) * 0.012 * idle;
    car.rotation.y = keyframe(K.ry, cur) + Math.sin(now / 1800) * 0.035 * idle;

    // Wheels and road: fast during the intro, then idle cruise + scroll speed.
    const speed = intro < 1 ? 26 * (1 - introEase) + 5 * idle : 5 * idle;
    const travel = speed * dt + Math.abs(delta) * 12;
    spin += travel / 0.34; // wheel radius ~0.34 units
    rig.setSpin(spin);
    road.advance(travel * 1.6);
    road.setOpacity(0.15 + 0.4 * Math.min(1, cur * 1.5));

    rig.setExplode({
      front: keyframe(K.front, cur),
      wheels: keyframe(K.wheels, cur),
      shell: keyframe(K.shell, cur),
      rear: keyframe(K.rear, cur),
    });

    // Camera orbit.
    const portrait = camera.aspect < 1;
    const zoom = portrait ? 1.75 : 1;
    const th = keyframe(K.th, cur) + Math.sin(now / 2500) * 0.06 * idle;
    const r = keyframe(K.r, cur) * zoom;
    const cx = x * 0.55;
    camera.position.set(cx + Math.sin(th) * r, keyframe(K.h, cur) * (portrait ? 1.25 : 1), Math.cos(th) * r);
    camera.lookAt(cx, 0.75, 0);

    // Slide the picture sideways (desktop) or up (phone) so the car sits beside the panel.
    const w = window.innerWidth;
    const h = window.innerHeight;
    const shift = keyframe(K.shift, cur) * Math.min(1, Math.max(0.85, w / 1400));
    if (w < 700) camera.setViewOffset(w, h, 0, (Math.min(1, cur) * 0.4 - 0.22) * h, w, h);
    else camera.setViewOffset(w, h, shift * w, 0, w, h);

    renderer.render(scene, camera);
    o.onFrame(cur);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  o.canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    running = false;
    o.onContextLost?.();
  });

  return { setPaint: rig.setPaint };
}
