import { describe, expect, it } from 'vitest';
import {
  formatClock,
  matchClock,
  parseClock,
  periodStartClocks,
  squadChangeClock,
  totalMatchClock,
} from '../src/lib/video/playlist';
import { makeVideo } from './helpers';

describe('playlist / match clock', () => {
  // v1: 46 min file, kickoff at 1:00 -> 45 min of play
  // v2: 47 min file, kickoff at 0:30
  const videos = [makeVideo('v1', 0, 2760, 60), makeVideo('v2', 1, 2820, 30)];

  it('computes period start clocks from prior periods', () => {
    const starts = periodStartClocks(videos);
    expect(starts.get('v1')).toBe(0);
    expect(starts.get('v2')).toBe(2700); // 2760 - 60
  });

  it('maps video time to match time, clamping pre-kickoff to period start', () => {
    expect(matchClock(videos, 'v1', 60)).toBe(0);
    expect(matchClock(videos, 'v1', 120)).toBe(60);
    expect(matchClock(videos, 'v1', 10)).toBe(0); // before kickoff
    expect(matchClock(videos, 'v2', 30)).toBe(2700);
    expect(matchClock(videos, 'v2', 90)).toBe(2760);
  });

  it('respects the order field, not array order', () => {
    const shuffled = [videos[1], videos[0]];
    expect(periodStartClocks(shuffled).get('v2')).toBe(2700);
  });

  it('formats clocks as m:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(2765)).toBe('46:05');
  });

  it('sums played duration across periods for the total match length', () => {
    // (2760 - 60) + (2820 - 30) = 2700 + 2790
    expect(totalMatchClock(videos)).toBe(5490);
  });

  it('ignores a period whose kickoff offset exceeds its duration', () => {
    expect(totalMatchClock([makeVideo('v3', 0, 50, 100)])).toBe(0);
  });

  describe('gapBeforeSeconds (untaped recording gaps)', () => {
    // v1 as above (0..2700), v2 gains a 300s untaped gap before its own footage
    const withGap = [videos[0], { ...videos[1], gapBeforeSeconds: 300 }];

    it('pushes the gapped period start later by the gap', () => {
      expect(periodStartClocks(withGap).get('v2')).toBe(3000); // 2700 + 300
    });

    it('carries the gap through matchClock for events in the gapped period', () => {
      expect(matchClock(withGap, 'v2', 30)).toBe(3000);
      expect(matchClock(withGap, 'v2', 90)).toBe(3060);
    });

    it('counts the gap toward the total match length', () => {
      expect(totalMatchClock(withGap)).toBe(5790); // 5490 + 300
    });

    it('treats a missing gapBeforeSeconds as zero', () => {
      expect(periodStartClocks(videos).get('v2')).toBe(2700);
    });
  });

  describe('parseClock', () => {
    it('parses valid m:ss strings back into seconds', () => {
      expect(parseClock('0:00')).toBe(0);
      expect(parseClock('46:05')).toBe(2765);
      expect(parseClock(' 5:09 ')).toBe(309); // tolerates surrounding whitespace
    });

    it('rejects malformed input', () => {
      expect(parseClock('')).toBeNull();
      expect(parseClock('abc')).toBeNull();
      expect(parseClock('5:60')).toBeNull(); // seconds out of range
      expect(parseClock('5')).toBeNull(); // missing seconds
    });
  });

  describe('squadChangeClock', () => {
    it('falls back to the video-derived clock when there is no override', () => {
      expect(squadChangeClock(videos, { videoId: 'v2', videoTime: 30 })).toBe(2700);
    });

    it('prefers matchClockOverride when present, ignoring videoId/videoTime', () => {
      expect(
        squadChangeClock(videos, { videoId: 'v2', videoTime: 30, matchClockOverride: 2820 }),
      ).toBe(2820);
    });
  });
});
