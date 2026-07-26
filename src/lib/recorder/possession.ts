import type { PossessionChange, PossessionState, TeamId, VideoRef } from '../types';
import { matchClock, periodStartClocks, totalMatchClock } from '../video/playlist';

/**
 * Who had the ball at a given match-clock time (in seconds), or `null` if
 * nothing's been recorded yet. Possession holds from a change's moment until
 * the next one — order is by match clock, not array order, so scrubbing
 * back and forth or recording out of order still resolves correctly. Ties
 * resolve to whichever change comes later in the array (the most recently
 * pressed, for live-recorded data).
 */
export function currentPossession(
  changes: PossessionChange[],
  videos: VideoRef[],
  atClock: number,
): PossessionState | null {
  let latest: { clock: number; state: PossessionState } | null = null;
  for (const c of changes) {
    const clock = matchClock(videos, c.videoId, c.videoTime);
    if (clock > atClock) continue;
    if (!latest || clock >= latest.clock) latest = { clock, state: c.state };
  }
  return latest?.state ?? null;
}

interface PossessionSegment {
  state: PossessionState;
  /** Match-clock seconds. */
  start: number;
  end: number;
}

/**
 * The whole match as contiguous possession segments, in match-clock order.
 * Ties (two changes at the same clock) collapse the earlier one to a
 * zero-length segment, so only the later one (by array order) is ever
 * visible — same tie-break as `currentPossession`. Time before the first
 * recorded change isn't covered by any segment (nothing's known about it).
 */
function possessionSegments(changes: PossessionChange[], videos: VideoRef[]): PossessionSegment[] {
  const total = totalMatchClock(videos);
  const sorted = changes
    .map((c) => ({ state: c.state, clock: matchClock(videos, c.videoId, c.videoTime) }))
    .sort((a, b) => a.clock - b.clock);

  const segments: PossessionSegment[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i].clock;
    const end = i + 1 < sorted.length ? sorted[i + 1].clock : total;
    if (end > start) segments.push({ state: sorted[i].state, start, end });
  }
  return segments;
}

export interface PossessionSummary {
  /** Seconds each side (or nobody, for 'out') held the ball, over the whole match. */
  seconds: Record<PossessionState, number>;
  /** Ball-in-play time: total match time minus 'out' time and any
   * not-yet-recorded time before the first possession change. */
  effectivePlaytime: number;
  /** Each team's share of effective playtime, 0-100 (0 if nothing's recorded). */
  pct: Record<TeamId, number>;
}

/** Possession totals for the whole match, excluding out-of-play time from
 * the percentage split (see PossessionSummary). */
export function possessionSummary(changes: PossessionChange[], videos: VideoRef[]): PossessionSummary {
  const seconds: Record<PossessionState, number> = { home: 0, away: 0, out: 0 };
  for (const seg of possessionSegments(changes, videos)) {
    seconds[seg.state] += seg.end - seg.start;
  }
  const effectivePlaytime = seconds.home + seconds.away;
  const pct: Record<TeamId, number> = {
    home: effectivePlaytime > 0 ? (seconds.home / effectivePlaytime) * 100 : 0,
    away: effectivePlaytime > 0 ? (seconds.away / effectivePlaytime) * 100 : 0,
  };
  return { seconds, effectivePlaytime, pct };
}

export interface VideoPossessionSegment {
  state: PossessionState;
  /** Local video time (seconds), within [0, video.duration]. */
  start: number;
  end: number;
}

/**
 * Possession segments in one video's own local time, for drawing on its seek
 * bar — clipped to that period's match-clock range. The pre-kickoff buffer
 * (before `kickoffOffset`) is never covered, since match time doesn't start
 * until then.
 */
export function possessionSegmentsForVideo(
  changes: PossessionChange[],
  videos: VideoRef[],
  videoId: string,
): VideoPossessionSegment[] {
  const video = videos.find((v) => v.id === videoId);
  if (!video) return [];
  const periodStart = periodStartClocks(videos).get(videoId) ?? 0;
  const periodEnd = periodStart + Math.max(0, video.duration - video.kickoffOffset);

  const result: VideoPossessionSegment[] = [];
  for (const seg of possessionSegments(changes, videos)) {
    const start = Math.max(seg.start, periodStart);
    const end = Math.min(seg.end, periodEnd);
    if (end <= start) continue;
    result.push({
      state: seg.state,
      start: start - periodStart + video.kickoffOffset,
      end: end - periodStart + video.kickoffOffset,
    });
  }
  return result;
}
