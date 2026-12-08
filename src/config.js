/**
 * Everything you might want to tune lives here: section names, the scroll
 * timeline, part labels and paint colours.
 */

export const MODEL_URL = `${import.meta.env.BASE_URL}${import.meta.env.VITE_MODEL_PATH || 'models/nissan-gtr.glb'}`;

/** Navigation steps. Index 0 is the hero, 1..5 match the panels' data-step. */
export const STEPS = ['Start', 'About', 'Drive', 'Education', 'Projects', 'Goals'];

/** Length of the car in scene units (metres-ish). */
export const CAR_LENGTH = 4.7;

/**
 * Scroll timeline. Each array has one value per step (0..5); values between
 * steps are eased. Angles in radians.
 *   x      car position along the road
 *   ry     car yaw
 *   th     camera orbit angle (0 = side view, PI/2 = front view)
 *   r      camera distance
 *   h      camera height
 *   shift  horizontal screen offset so the car sits beside the open panel
 */
export const TIMELINE = {
  x: [0, 0, 0, 0, 0, 0],
  ry: [0, 0.1, -0.25, 0.2, -0.15, 0.45],
  th: [0.25, 0.55, 1.0, 0.05, 0.35, 0.8],
  r: [10.8, 8.6, 7.6, 10, 11, 12.5],
  h: [1.6, 2.2, 2.6, 1.2, 4.2, 5],
  shift: [-0.29, -0.17, 0.17, -0.17, 0.17, -0.17],

  // Exploded-view amounts (0 = assembled, 1 = fully apart)
  front: [0, 0, 1, 0, 0, 1],
  wheels: [0, 0, 0, 1, 0, 1],
  shell: [0, 0, 0, 0, 1, 1],
  rear: [0, 0, 0, 0, 0, 1],
};

/** How far each group travels when fully exploded (scene units). */
export const EXPLODE = {
  front: 0.95, // forward
  rear: 1.1, // backward
  wheels: 1.15, // sideways
  shellLift: 1.6, // body panels up
  glassLift: 2.6, // glass rises above the body
};

/**
 * Clickable groups: which mesh names belong to which group, the tooltip label,
 * and the step the click scrolls to.
 */
export const PARTS = {
  body: { label: 'Body', step: 1, match: /^body_(paint|brightwork|mirror)/ },
  front: { label: 'Headlights and grille', step: 2, match: /^front_/ },
  wheels: { label: 'Wheels and brakes', step: 3, match: /^(wheel_|caliper_)/ },
  cabin: { label: 'Glass and cabin', step: 4, match: /^(glass_|body_cabin|body_trim)/ },
  rear: { label: 'Tail lights', step: 5, match: /^rear_/ },
};

/** Paint options. First one is the default. */
export const PAINTS = [
  { name: 'Bayside blue', color: '#1d4fc4' },
  { name: 'Midnight purple', color: '#3a1d52' },
  { name: 'Pearl white', color: '#eeece6' },
  { name: 'Sunset orange', color: '#e4631c' },
];
