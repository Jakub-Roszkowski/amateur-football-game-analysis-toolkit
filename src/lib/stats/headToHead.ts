import type { PlayerStats } from './aggregate';

/** One spoke of the head-to-head radar / row of the comparison table. */
export interface RadarMetric {
  key: string;
  label: string;
  value: (s: PlayerStats) => number;
}

/** Outfield player profile — mirrors the categories from the old scouting-radar tool. */
export const OUTFIELD_METRICS: RadarMetric[] = [
  { key: 'passes', label: 'Passes', value: (s) => s.passes.won },
  { key: 'keyPasses', label: 'Key passes', value: (s) => s.keyPasses },
  { key: 'progressivePasses', label: 'Prog. passes', value: (s) => s.progressivePasses.won },
  { key: 'shots', label: 'Shots', value: (s) => s.shots.total },
  { key: 'groundDuels', label: 'Ground duels', value: (s) => s.groundDuels.won },
  { key: 'dribbles', label: 'Dribbles', value: (s) => s.dribbles.won },
  { key: 'tackles', label: 'Tackles', value: (s) => s.tackles.won },
  { key: 'interceptions', label: 'Interceptions', value: (s) => s.interceptions },
  { key: 'clearances', label: 'Clearances', value: (s) => s.clearances },
  { key: 'turnovers', label: 'Turnovers', value: (s) => s.turnovers },
  { key: 'foulsCommitted', label: 'Fouls', value: (s) => s.foulsCommitted },
  { key: 'foulsSuffered', label: 'Fouled', value: (s) => s.foulsSuffered },
];

/** Goalkeeper profile — outfield categories that rarely apply to a keeper are dropped. */
export const GK_METRICS: RadarMetric[] = [
  { key: 'passes', label: 'Passes', value: (s) => s.passes.won },
  { key: 'progressivePasses', label: 'Prog. passes', value: (s) => s.progressivePasses.won },
  { key: 'longBalls', label: 'Long passes', value: (s) => s.longBalls.won },
  { key: 'interceptions', label: 'Interceptions', value: (s) => s.interceptions },
  { key: 'clearances', label: 'Clearances', value: (s) => s.clearances },
  { key: 'saves', label: 'Saves', value: (s) => s.saves },
  { key: 'blocks', label: 'Blocks', value: (s) => s.blocks },
  { key: 'turnovers', label: 'Turnovers', value: (s) => s.turnovers },
];

/**
 * Value as a percentage of the best performer in `pool` for this metric —
 * equivalent to min-max normalization with the minimum pinned at 0 (every
 * metric here is a non-negative count). Falls back to a neutral 50 when the
 * whole pool is 0, so an empty radar doesn't collapse to a point.
 */
export function normalizedPct(target: PlayerStats, pool: PlayerStats[], metric: RadarMetric): number {
  const max = Math.max(0, ...pool.map(metric.value));
  if (max <= 0) return 50;
  return Math.min(100, Math.max(0, (metric.value(target) / max) * 100));
}

export interface RadarPoint {
  x: number;
  y: number;
}

/**
 * Vertices of a closed radar polygon for `valuesPct` (one per axis, 0-100),
 * evenly spaced clockwise starting at 12 o'clock. Returns N+1 points (first
 * repeated at the end) so callers can draw either a `<polygon>` or a `<path>`.
 */
export function radarPolygon(valuesPct: number[], cx: number, cy: number, radius: number): RadarPoint[] {
  const n = valuesPct.length;
  const pts = valuesPct.map((pct, i) => {
    const angle = (i / n) * 2 * Math.PI;
    const r = (Math.max(0, Math.min(100, pct)) / 100) * radius;
    return { x: cx + r * Math.sin(angle), y: cy - r * Math.cos(angle) };
  });
  return [...pts, pts[0]];
}

/** One point per axis at a given radius (grid rings, spokes, axis labels). */
export function radarAxisPoints(n: number, cx: number, cy: number, radius: number): RadarPoint[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * 2 * Math.PI;
    return { x: cx + radius * Math.sin(angle), y: cy - radius * Math.cos(angle) };
  });
}
