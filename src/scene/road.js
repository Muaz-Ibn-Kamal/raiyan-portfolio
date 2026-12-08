/**
 * Lane markings that scroll past the car to sell the sense of speed.
 */
import * as THREE from 'three';

const COUNT = 12;
const GAP = 5;
const SPAN = COUNT * GAP;

export function createRoad(scene) {
  const geo = new THREE.BoxGeometry(2.2, 0.02, 0.16);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  const lanes = [-3.4, 3.7];
  const strips = new THREE.InstancedMesh(geo, mat, COUNT * lanes.length);
  strips.position.y = 0.012;
  scene.add(strips);

  const m = new THREE.Matrix4();
  let travelled = 0;

  /** Move the markings by `distance` units (negative = car moving forward). */
  function advance(distance) {
    travelled += distance;
    let k = 0;
    for (let i = 0; i < COUNT; i++) {
      const x = ((((i * GAP - travelled) % SPAN) + SPAN) % SPAN) - SPAN / 2;
      for (const z of lanes) strips.setMatrixAt(k++, m.makeTranslation(x, 0, z));
    }
    strips.instanceMatrix.needsUpdate = true;
  }
  advance(0);

  const setOpacity = (o) => { mat.opacity = o; };

  return { advance, setOpacity };
}
