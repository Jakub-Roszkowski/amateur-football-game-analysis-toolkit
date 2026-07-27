import type { PlayerStats } from './aggregate';
import { t, type TranslationKey } from '../i18n/translations';

/** One spoke of the head-to-head radar / row of the comparison table. */
export interface RadarMetric {
  key: string;
  labelKey: TranslationKey;
  value: (s: PlayerStats) => number;
}

/** Translated label for a radar metric — resolved at render time (locale-reactive). */
export function metricLabel(m: RadarMetric): string {
  return t(m.labelKey);
}

/** Outfield player profile — mirrors the categories from the old scouting-radar tool. */
export const OUTFIELD_METRICS: RadarMetric[] = [
  { key: 'passes', labelKey: 'stats.metric.passes', value: (s) => s.passes.won },
  { key: 'keyPasses', labelKey: 'stats.metric.keyPasses', value: (s) => s.keyPasses },
  { key: 'progressivePasses', labelKey: 'stats.metric.progPasses', value: (s) => s.progressivePasses.won },
  { key: 'shots', labelKey: 'stats.metric.shots', value: (s) => s.shots.total },
  { key: 'groundDuels', labelKey: 'stats.metric.groundDuels', value: (s) => s.groundDuels.won },
  { key: 'dribbles', labelKey: 'stats.metric.dribbles', value: (s) => s.dribbles.won },
  { key: 'tackles', labelKey: 'stats.metric.tackles', value: (s) => s.tackles.won },
  { key: 'pressingTraps', labelKey: 'stats.metric.pressingTraps', value: (s) => s.pressingTraps.won },
  { key: 'interceptions', labelKey: 'stats.metric.interceptions', value: (s) => s.interceptions },
  { key: 'clearances', labelKey: 'stats.metric.clearances', value: (s) => s.clearances },
  { key: 'turnovers', labelKey: 'stats.metric.turnovers', value: (s) => s.turnovers },
  { key: 'foulsCommitted', labelKey: 'stats.metric.fouls', value: (s) => s.foulsCommitted },
  { key: 'foulsSuffered', labelKey: 'stats.metric.fouled', value: (s) => s.foulsSuffered },
];

/** Goalkeeper profile — outfield categories that rarely apply to a keeper are dropped. */
export const GK_METRICS: RadarMetric[] = [
  { key: 'passes', labelKey: 'stats.metric.passes', value: (s) => s.passes.won },
  { key: 'progressivePasses', labelKey: 'stats.metric.progPasses', value: (s) => s.progressivePasses.won },
  { key: 'longBalls', labelKey: 'stats.metric.longPasses', value: (s) => s.longBalls.won },
  { key: 'interceptions', labelKey: 'stats.metric.interceptions', value: (s) => s.interceptions },
  { key: 'clearances', labelKey: 'stats.metric.clearances', value: (s) => s.clearances },
  { key: 'saves', labelKey: 'stats.metric.saves', value: (s) => s.saves },
  { key: 'blocks', labelKey: 'stats.metric.blocks', value: (s) => s.blocks },
  { key: 'turnovers', labelKey: 'stats.metric.turnovers', value: (s) => s.turnovers },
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
