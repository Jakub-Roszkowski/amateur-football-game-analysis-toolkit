import { describe, expect, it } from 'vitest';
import {
  currentPossession,
  possessionSegmentsForVideo,
  possessionSummary,
} from '../src/lib/recorder/possession';
import { makePossessionChange, makeVideo } from './helpers';

describe('currentPossession', () => {
  it('is null before anything has been recorded', () => {
    expect(currentPossession([], [makeVideo('v1', 0, 1000)], 500)).toBeNull();
  });

  it('holds the last state until the next change, by match clock not array order', () => {
    const videos = [makeVideo('v1', 0, 3000, 0)];
    const changes = [
      makePossessionChange({ state: 'home', videoTime: 100 }),
      makePossessionChange({ state: 'out', videoTime: 300 }),
      makePossessionChange({ state: 'away', videoTime: 200 }),
    ];

    expect(currentPossession(changes, videos, 50)).toBeNull(); // before the first change
    expect(currentPossession(changes, videos, 150)).toBe('home');
    expect(currentPossession(changes, videos, 250)).toBe('away'); // clock order, not array order
    expect(currentPossession(changes, videos, 1000)).toBe('out');
  });

  it('resolves ties at the same clock to the later array entry', () => {
    const videos = [makeVideo('v1', 0, 3000, 0)];
    const changes = [
      makePossessionChange({ state: 'home', videoTime: 100 }),
      makePossessionChange({ state: 'away', videoTime: 100 }),
    ];
    expect(currentPossession(changes, videos, 100)).toBe('away');
  });

  it('orders changes across periods by match clock', () => {
    const videos = [makeVideo('v1', 0, 1000, 0), makeVideo('v2', 1, 1000, 0)];
    const changes = [
      makePossessionChange({ state: 'away', videoId: 'v2', videoTime: 10 }), // clock 1010
      makePossessionChange({ state: 'home', videoId: 'v1', videoTime: 500 }), // clock 500
    ];
    expect(currentPossession(changes, videos, 600)).toBe('home');
    expect(currentPossession(changes, videos, 1500)).toBe('away');
  });
});

describe('possessionSummary', () => {
  it('splits time into home/away/out, and time before the first change into neither', () => {
    const videos = [makeVideo('v1', 0, 1000, 0)];
    const changes = [
      makePossessionChange({ state: 'home', videoTime: 100 }),
      makePossessionChange({ state: 'out', videoTime: 400 }),
      makePossessionChange({ state: 'away', videoTime: 700 }),
    ];
    const s = possessionSummary(changes, videos);
    expect(s.seconds).toEqual({ home: 300, away: 300, out: 300 }); // [0,100) uncounted
    expect(s.effectivePlaytime).toBe(600); // out-of-play time excluded
    expect(s.pct.home).toBeCloseTo(50);
    expect(s.pct.away).toBeCloseTo(50);
  });

  it('is all zero when nothing has been recorded', () => {
    const s = possessionSummary([], [makeVideo('v1', 0, 1000)]);
    expect(s.seconds).toEqual({ home: 0, away: 0, out: 0 });
    expect(s.effectivePlaytime).toBe(0);
    expect(s.pct).toEqual({ home: 0, away: 0 });
  });

  it('a tie at the same clock collapses the earlier entry to zero length', () => {
    const videos = [makeVideo('v1', 0, 1000, 0)];
    const changes = [
      makePossessionChange({ state: 'home', videoTime: 100 }),
      makePossessionChange({ state: 'away', videoTime: 100 }),
    ];
    const s = possessionSummary(changes, videos);
    expect(s.seconds.home).toBe(0);
    expect(s.seconds.away).toBe(900);
  });

  it('spans multiple periods via the total match clock', () => {
    const videos = [makeVideo('v1', 0, 1000, 0), makeVideo('v2', 1, 1000, 0)];
    const changes = [makePossessionChange({ state: 'home', videoTime: 0 })]; // clock 0, runs to the end
    const s = possessionSummary(changes, videos);
    expect(s.seconds.home).toBe(2000);
    expect(s.effectivePlaytime).toBe(2000);
  });
});

describe('possessionSegmentsForVideo', () => {
  it("clips segments to one video's local time when it's the only period", () => {
    const videos = [makeVideo('v1', 0, 1000, 0)];
    const changes = [makePossessionChange({ state: 'home', videoTime: 100 })];
    expect(possessionSegmentsForVideo(changes, videos, 'v1')).toEqual([
      { state: 'home', start: 100, end: 1000 },
    ]);
  });

  it('converts match-clock segments into each period’s own local time, skipping the pre-kickoff buffer', () => {
    const videos = [makeVideo('v1', 0, 1000, 0), makeVideo('v2', 1, 1000, 50)];
    const changes = [
      makePossessionChange({ state: 'home', videoId: 'v1', videoTime: 200 }), // clock 200
      makePossessionChange({ state: 'away', videoId: 'v2', videoTime: 100 }), // clock 1000 + (100-50) = 1050
    ];

    expect(possessionSegmentsForVideo(changes, videos, 'v1')).toEqual([
      { state: 'home', start: 200, end: 1000 },
    ]);
    // v2: periodStart 1000, kickoffOffset 50 -> local = clock - 1000 + 50.
    expect(possessionSegmentsForVideo(changes, videos, 'v2')).toEqual([
      { state: 'home', start: 50, end: 100 },
      { state: 'away', start: 100, end: 1000 },
    ]);
  });

  it('returns nothing for an unknown video id', () => {
    expect(possessionSegmentsForVideo([], [makeVideo('v1', 0, 1000)], 'ghost')).toEqual([]);
  });
});
