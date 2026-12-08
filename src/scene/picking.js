/**
 * Hover tooltips and click-to-jump on car parts.
 */
import * as THREE from 'three';

export function createPicking({ canvas, camera, targets, tip, onPick }) {
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function pick(x, y) {
    ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(targets, true)[0];
    let o = hit?.object;
    while (o && o.userData.step === undefined) o = o.parent;
    return o ? o.userData : null;
  }

  function onMove(e) {
    if (e.pointerType === 'touch') return;
    const part = pick(e.clientX, e.clientY);
    canvas.style.cursor = part ? 'pointer' : '';
    tip.style.opacity = part ? '1' : '0';
    if (part) {
      tip.textContent = part.label;
      tip.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`;
    }
  }

  function onClick(e) {
    const part = pick(e.clientX, e.clientY);
    if (part) onPick(part.step);
  }

  window.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('click', onClick);

  return {
    dispose() {
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
    },
  };
}
