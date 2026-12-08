export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Smoothstep easing. */
export const ease = (t) => t * t * (3 - 2 * t);

/** Sample a per-step keyframe array at fractional position f, with easing between steps. */
export function keyframe(values, f) {
  const i = Math.min(Math.floor(f), values.length - 2);
  const t = ease(clamp(f - i));
  return values[i] + (values[i + 1] - values[i]) * t;
}
