/**
 * Loads the Nissan GT-R and rigs it for animation:
 *  - normalises size/orientation (front of the car points to +X, wheels on y = 0)
 *  - regroups meshes into clickable parts (body, front, wheels, cabin, rear)
 *  - splits the rear axle (one mesh in the source model) into two wheels
 *  - gives every wheel a spinner on its own axle, straightened to drive straight
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { CAR_LENGTH, EXPLODE, PARTS } from '../config.js';

const v = new THREE.Vector3();

export async function loadCar(url, onProgress) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url, (e) => {
    if (e.lengthComputable && e.total) onProgress?.(e.loaded / e.total);
  });
  return rigCar(gltf.scene);
}

function rigCar(model) {
  const car = new THREE.Group();
  car.name = 'car';

  // --- Normalise: front (+Z in the file) -> +X, scale to CAR_LENGTH, sit on the ground.
  const holder = new THREE.Group();
  holder.add(model);
  holder.rotation.y = Math.PI / 2;
  car.add(holder);
  car.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(holder);
  holder.scale.setScalar(CAR_LENGTH / box.getSize(v).x);
  car.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(holder);
  const c = box.getCenter(new THREE.Vector3());
  holder.position.set(-c.x, -box.min.y, -c.z);
  car.updateMatrixWorld(true);

  const meshes = [];
  model.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      meshes.push(o);
    }
  });

  // --- Paint material (shared by every body panel).
  const paintMesh = meshes.find((m) => m.name === 'body_paint');
  const paint = paintMesh?.material ?? null;
  if (paint) {
    paint.metalness = 0.75;
    paint.roughness = 0.32;
    if ('clearcoat' in paint) {
      paint.clearcoat = 1;
      paint.clearcoatRoughness = 0.04;
    }
  }

  // --- Part groups (moved as a unit by the timeline, and used for picking).
  const groups = {};
  for (const [key, def] of Object.entries(PARTS)) {
    const g = new THREE.Group();
    g.name = key;
    g.userData = { label: def.label, step: def.step };
    car.add(g);
    groups[key] = g;
  }

  // --- Wheels.
  const wheels = [];
  const wheelParts = (id) => meshes.filter((m) => m.name.startsWith(`wheel_${id}_`));
  const caliper = (id) => meshes.filter((m) => m.name === `caliper_${id}`);
  const axleOf = (id) => {
    const node = model.getObjectByName(`wheel_${id}`);
    const q = node ? node.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
    // In the source file each wheel's axle is its local X axis.
    return new THREE.Vector3(1, 0, 0).applyQuaternion(q).normalize();
  };

  for (const id of ['FR', 'FL']) {
    const parts = wheelParts(id);
    if (parts.length) wheels.push(makeWheel(groups.wheels, parts, caliper(id), axleOf(id)));
  }
  // Rear axle: both rear wheels are one mesh in the source; split by side.
  const rear = wheelParts('R');
  if (rear.length) {
    const axle = axleOf('R');
    const sides = { L: [], R: [] };
    const calSides = { L: [], R: [] };
    for (const m of rear) {
      const [l, r] = splitBySide(m);
      sides.L.push(l); sides.R.push(r);
    }
    for (const m of caliper('R')) {
      const [l, r] = splitBySide(m);
      calSides.L.push(l); calSides.R.push(r);
    }
    for (const s of ['L', 'R']) wheels.push(makeWheel(groups.wheels, sides[s], calSides[s], axle));
  }

  // --- Everything else goes into its part group (keeping its world pose).
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const [key, def] of Object.entries(PARTS)) {
      if (key !== 'wheels' && def.match.test(o.name)) {
        groups[key].userData.pending ??= [];
        groups[key].userData.pending.push(o);
        break;
      }
    }
  });
  for (const g of Object.values(groups)) {
    for (const o of g.userData.pending ?? []) g.attach(o);
    delete g.userData.pending;
  }

  // Glass rises further than the body: give it its own sub-group inside "cabin".
  const glass = new THREE.Group();
  groups.cabin.add(glass);
  for (const o of [...groups.cabin.children]) if (/^glass_/.test(o.name)) glass.attach(o);

  // Anything left unmatched stays in the holder and moves with the body.
  groups.body.attach(holder);

  /** Apply exploded-view amounts (0..1). */
  function setExplode({ front, wheels: w, shell, rear: r }) {
    const lift = shell * EXPLODE.shellLift;
    groups.body.position.y = lift;
    groups.front.position.set(front * EXPLODE.front, lift, 0);
    groups.rear.position.set(-r * EXPLODE.rear, lift, 0);
    glass.position.y = shell * EXPLODE.glassLift;
    for (const wh of wheels) wh.group.position.z = wh.base.z + Math.sign(wh.base.z) * w * EXPLODE.wheels;
  }

  /** Roll every wheel to the given angle (radians, positive = forward). */
  function setSpin(angle) {
    for (const wh of wheels) wh.spinner.quaternion.setFromAxisAngle(wh.axle, -angle * Math.sign(wh.axle.z || 1));
  }

  function setPaint(color) {
    if (paint) paint.color.set(color);
  }

  return { car, groups, setExplode, setSpin, setPaint, pickables: Object.values(groups) };
}

/**
 * Build a wheel: outer group (position, carries the caliper) > spinner (rotates).
 * The steering angle baked into the model is removed so the car drives straight.
 */
function makeWheel(parent, rolling, fixed, axle) {
  const box = new THREE.Box3();
  for (const m of rolling) box.expandByObject(m);
  const center = box.getCenter(new THREE.Vector3());

  const group = new THREE.Group();
  group.position.copy(center);
  parent.add(group);
  const spinner = new THREE.Group();
  group.add(spinner);
  group.updateMatrixWorld(true);

  for (const m of rolling) spinner.attach(m);
  for (const m of fixed) group.attach(m);

  // Straighten: rotate so the axle lines up with the car's side axis (Z).
  const target = new THREE.Vector3(0, 0, Math.sign(axle.z) || 1);
  group.quaternion.setFromUnitVectors(axle, target);

  return { group, spinner, axle: axle.clone(), base: center.clone() };
}

/** Split one mesh into two meshes by which side of the car (Z < 0 / Z > 0) each triangle is on. */
function splitBySide(mesh) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  const index = geo.index;
  const count = index ? index.count : pos.count;
  const left = [];
  const right = [];
  const m = mesh.matrixWorld;
  for (let i = 0; i < count; i += 3) {
    let z = 0;
    const tri = [];
    for (let k = 0; k < 3; k++) {
      const vi = index ? index.getX(i + k) : i + k;
      tri.push(vi);
      z += v.fromBufferAttribute(pos, vi).applyMatrix4(m).z;
    }
    (z < 0 ? left : right).push(...tri);
  }
  const make = (ids, suffix) => {
    const g = geo.clone();
    g.setIndex(ids);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const out = new THREE.Mesh(g, mesh.material);
    out.name = mesh.name + suffix;
    out.castShadow = out.receiveShadow = true;
    out.matrixAutoUpdate = true;
    mesh.matrix.decompose(out.position, out.quaternion, out.scale);
    mesh.parent.add(out);
    return out;
  };
  const parts = [make(left, '_L'), make(right, '_R')];
  mesh.removeFromParent();
  geo.dispose();
  parts.forEach((p) => p.updateMatrixWorld(true));
  return parts;
}
