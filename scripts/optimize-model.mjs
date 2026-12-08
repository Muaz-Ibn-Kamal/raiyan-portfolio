#!/usr/bin/env node
/**
 * Model pipeline: assets/source/nissan_gt-r.glb -> public/models/nissan-gtr.glb
 *
 * 1. Gives every node a clean, semantic name (the runtime looks parts up by these names).
 * 2. Removes unused data and duplicate accessors/materials.
 * 3. Converts textures to WebP (max 1024 px).
 * 4. Quantizes and meshopt-compresses the geometry.
 *
 * Node hierarchy and transforms are kept on purpose (no flatten/join), so that
 * wheels, lights, glass and body stay separate, animatable parts.
 *
 * Usage: npm run optimize:model
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { statSync } from 'node:fs';

const SRC = 'assets/source/nissan_gt-r.glb';
const OUT = 'public/models/nissan-gtr.glb';

// Original Sketchfab mesh-node name -> semantic name used by src/scene/car.js
const RENAME = {
  'mesh_light_0': 'rear_lens',
  'mesh.001_paint_0': 'body_paint',
  'mesh.002_chrome_0': 'front_chrome',
  'mesh.003_mlack_0': 'body_cabin',
  'mesh.004_bumpa_0': 'body_trim',
  'mesh.005_nlinka_0': 'front_indicator',
  'mesh.006_xenon_0': 'front_xenon',
  'mesh.007_black_0': 'front_housing',
  'mesh.008_bhrome_0': 'body_brightwork',
  'mesh.009_mirror_0': 'body_mirror',
  'mesh.010_glass_l_0': 'front_lens',
  'mesh.011_glass_0': 'glass_windows',
  'mesh.012_brake_0': 'rear_brakelight',
  'mesh.013_red2_0': 'rear_reflector',
  'mesh.014_red_0': 'rear_lamp',
  'mesh.015_grill_0': 'front_grille',
  // wheels: FR = front right, FL = front left, R = rear axle (both rear wheels in one mesh)
  'wheel': 'wheel_FR', 'wheel_tire.001_0': 'wheel_FR_tire', 'wheel_rim_0': 'wheel_FR_rim',
  'wheel_chrome.001_0': 'wheel_FR_hub', 'wheel_disc_0': 'wheel_FR_disc', 'Vert_cali_0': 'caliper_FR',
  'wheel.002': 'wheel_FL', 'wheel.002_tire.001_0': 'wheel_FL_tire', 'wheel.002_rim_0': 'wheel_FL_rim',
  'wheel.002_chrome.001_0': 'wheel_FL_hub', 'wheel.002_disc_0': 'wheel_FL_disc', 'Vert.002_cali_0': 'caliper_FL',
  'wheel.001': 'wheel_R', 'wheel.001_tire.001_0': 'wheel_R_tire', 'wheel.001_rim_0': 'wheel_R_rim',
  'wheel.001_chrome.001_0': 'wheel_R_hub', 'wheel.001_disc_0': 'wheel_R_disc', 'Vert.001_cali_0': 'caliper_R',
  'Sketchfab_model': 'gtr',
};

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const doc = await io.read(SRC);
let renamed = 0;
for (const node of doc.getRoot().listNodes()) {
  const next = RENAME[node.getName()];
  if (next) { node.setName(next); renamed++; }
}
console.log(`renamed ${renamed} nodes`);

await doc.transform(
  dedup(),
  prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024] }),
  quantize(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);

await io.write(OUT, doc);
const kb = (f) => (statSync(f).size / 1024).toFixed(0) + ' KB';
console.log(`${SRC} (${kb(SRC)}) -> ${OUT} (${kb(OUT)})`);
