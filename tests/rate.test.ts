import { describe, expect, it } from 'vitest';
import { nextPlaybackRate, RATE_MAX, RATE_MIN, RATE_STEP } from '../src/lib/video/rate';

describe('nextPlaybackRate', () => {
  it('steps up or down by one notch', () => {
    expect(nextPlaybackRate(1, 1)).toBeCloseTo(1 + RATE_STEP);
    expect(nextPlaybackRate(1, -1)).toBeCloseTo(1 - RATE_STEP);
  });

  it('clamps at the top of the range', () => {
    expect(nextPlaybackRate(RATE_MAX, 1)).toBe(RATE_MAX);
    expect(nextPlaybackRate(RATE_MAX - 0.01, 1)).toBe(RATE_MAX);
  });

  it('clamps at the bottom of the range', () => {
    expect(nextPlaybackRate(RATE_MIN, -1)).toBe(RATE_MIN);
    expect(nextPlaybackRate(RATE_MIN + 0.01, -1)).toBe(RATE_MIN);
  });

  it('avoids floating-point drift over repeated steps', () => {
    let rate = 1;
    for (let i = 0; i < 10; i++) rate = nextPlaybackRate(rate, 1);
    expect(rate).toBeCloseTo(1 + 10 * RATE_STEP);
    for (let i = 0; i < 10; i++) rate = nextPlaybackRate(rate, -1);
    expect(rate).toBeCloseTo(1);
  });
});
