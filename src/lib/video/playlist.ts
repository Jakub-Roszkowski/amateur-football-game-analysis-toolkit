import type { SquadChange, VideoRef } from '../types';

/**
 * The match clock concatenates periods: each video contributes
 * `gapBeforeSeconds` (untaped real time immediately before it, if any) plus
 * (duration - kickoffOffset) seconds of match time, in `order` order.
 */

export function sortedVideos(videos: VideoRef[]): VideoRef[] {
  return [...videos].sort((a, b) => a.order - b.order);
}

/** Match-clock seconds at which each video's play starts. */
export function periodStartClocks(videos: VideoRef[]): Map<string, number> {
  const map = new Map<string, number>();
  let clock = 0;
  for (const v of sortedVideos(videos)) {
    clock += v.gapBeforeSeconds ?? 0;
    map.set(v.id, clock);
    clock += Math.max(0, v.duration - v.kickoffOffset);
  }
  return map;
}

export function matchClock(videos: VideoRef[], videoId: string, videoTime: number): number {
  const starts = periodStartClocks(videos);
  const video = videos.find((v) => v.id === videoId);
  const start = starts.get(videoId);
  if (!video || start === undefined) return videoTime;
  return start + Math.max(0, videoTime - video.kickoffOffset);
}

/** Total match-clock length across all periods (sum of each video's played duration, plus any gaps). */
export function totalMatchClock(videos: VideoRef[]): number {
  return videos.reduce(
    (sum, v) => sum + (v.gapBeforeSeconds ?? 0) + Math.max(0, v.duration - v.kickoffOffset),
    0,
  );
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Parses an `m:ss` clock string (as produced by `formatClock`) back into seconds, or null if malformed. */
export function parseClock(input: string): number | null {
  const match = /^(\d+):([0-5]\d)$/.exec(input.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * A squad change's effective match-clock time: `matchClockOverride` if set
 * (the known real time, for a change recorded against the nearest available
 * video moment rather than its true one), otherwise derived from where it
 * was actually clicked in the video.
 */
export function squadChangeClock(
  videos: VideoRef[],
  change: Pick<SquadChange, 'videoId' | 'videoTime' | 'matchClockOverride'>,
): number {
  return change.matchClockOverride ?? matchClock(videos, change.videoId, change.videoTime);
}

export function formatVideoTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
