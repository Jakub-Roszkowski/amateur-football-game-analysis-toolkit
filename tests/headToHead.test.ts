import { describe, expect, it } from 'vitest';
import {
  normalizedPct,
  radarAxisPoints,
  radarPolygon,
  type RadarMetric,
} from '../src/lib/stats/headToHead';
import type { PlayerStats } from '../src/lib/stats/aggregate';

function stats(partial: Partial<PlayerStats>): PlayerStats {
  return {
    playerId: 'p',
    teamId: 'home',
    passes: { att: 0, won: 0 },
    keyPasses: 0,
    progressivePasses: { att: 0, won: 0 },
    longBalls: { att: 0, won: 0 },
    turnovers: 0,
    xg: 0,
    xt: 0,
    shots: { total: 0, onTarget: 0, goals: 0 },
    groundDuels: { att: 0, won: 0 },
    dribbles: { att: 0, won: 0 },
    tackles: { att: 0, won: 0 },
    aerials: { att: 0, won: 0 },
    pressingTraps: { att: 0, won: 0 },
    interceptions: 0,
    clearances: 0,
    saves: 0,
    blocks: 0,
    mistakes: 0,
    foulsCommitted: 0,
    foulsSuffered: 0,
    offsides: 0,
    ...partial,
  };
}

const clearances: RadarMetric = {
  key: 'clearances',
  labelKey: 'stats.metric.clearances',
  value: (s) => s.clearances,
};

describe('normalizedPct', () => {
  it('scales relative to the best performer in the pool, min pinned at 0', () => {
    const pool = [stats({ clearances: 4 }), stats({ clearances: 8 }), stats({ clearances: 2 })];
    expect(normalizedPct(stats({ clearances: 8 }), pool, clearances)).toBe(100);
    expect(normalizedPct(stats({ clearances: 4 }), pool, clearances)).toBe(50);
    expect(normalizedPct(stats({ clearances: 0 }), pool, clearances)).toBe(0);
  });

  it('falls back to a neutral 50 when the whole pool is zero', () => {
    const pool = [stats({}), stats({})];
    expect(normalizedPct(stats({}), pool, clearances)).toBe(50);
  });
});

describe('radarAxisPoints / radarPolygon', () => {
  it('places the first axis at 12 o\'clock and goes clockwise', () => {
    const pts = radarAxisPoints(4, 100, 100, 50);
    expect(pts[0]).toEqual({ x: 100, y: 50 }); // top
    expect(pts[1].x).toBeCloseTo(150); // right
    expect(pts[1].y).toBeCloseTo(100);
    expect(pts[2].x).toBeCloseTo(100); // bottom
    expect(pts[2].y).toBeCloseTo(150);
  });

  it('closes the polygon by repeating the first point, scaled by pct/radius', () => {
    const poly = radarPolygon([100, 0, 50, 0], 100, 100, 50);
    expect(poly).toHaveLength(5);
    expect(poly[0]).toEqual(poly[4]);
    expect(poly[0]).toEqual({ x: 100, y: 50 }); // 100% toward the top axis
    expect(poly[1]).toEqual({ x: 100, y: 100 }); // 0% collapses to center
  });
});
