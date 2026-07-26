/** Shared bounds for playback rate — the VideoPlayer slider and the mouse-wheel
 * speed control both use these, so they always agree on the usable range. */
export const RATE_MIN = 0.25;
export const RATE_MAX = 2;
export const RATE_STEP = 0.05;

/** Next playback rate after one wheel notch, clamped to [RATE_MIN, RATE_MAX]. */
export function nextPlaybackRate(current: number, dir: 1 | -1): number {
  const next = current + dir * RATE_STEP;
  return Math.round(Math.min(RATE_MAX, Math.max(RATE_MIN, next)) * 100) / 100;
}
