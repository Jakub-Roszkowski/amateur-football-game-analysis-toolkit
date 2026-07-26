import { describe, expect, it } from 'vitest';
import { visibleRoster, type Team } from '../src/lib/types';
import { activeRoster, computeLineup, isLineupLocked } from '../src/lib/recorder/lineup';
import { makePlayer, makeSquadChange, makeTeams, makeVideo } from './helpers';

describe('computeLineup', () => {
  it('starts from the starting XI: starters on the pitch with their base position, others benched', () => {
    const [home] = makeTeams();
    home.players[0].position = 'ST';
    home.players[1].position = 'GK';
    home.startingXI = ['home-0'];

    const lineup = computeLineup(home, [], [], 0);
    expect(lineup.get('home-0')).toEqual({ onPitch: true, position: 'ST' });
    expect(lineup.get('home-1')).toEqual({ onPitch: false, position: 'GK' });
  });

  it('a substitution replaces a player 1:1, inheriting their position, from the moment it happens', () => {
    const [home] = makeTeams();
    home.players[0].position = 'CB';
    home.startingXI = ['home-0'];
    const videos = [makeVideo('v1', 0, 3000, 0)];
    const sub = makeSquadChange({
      type: 'substitution',
      teamId: 'home',
      playerOutId: 'home-0',
      playerInId: 'home-1',
      videoTime: 100,
    });

    const before = computeLineup(home, [sub], videos, 99);
    expect(before.get('home-0')!.onPitch).toBe(true);
    expect(before.get('home-1')!.onPitch).toBe(false);

    const after = computeLineup(home, [sub], videos, 100);
    expect(after.get('home-0')).toEqual({ onPitch: false, position: 'CB' });
    expect(after.get('home-1')).toEqual({ onPitch: true, position: 'CB' });
  });

  it("a position swap exchanges two on-pitch players' current positions", () => {
    const [home] = makeTeams();
    home.players[0].position = 'CB';
    home.players[1].position = 'ST';
    home.startingXI = ['home-0', 'home-1'];
    const videos = [makeVideo('v1', 0, 3000, 0)];
    const swap = makeSquadChange({
      type: 'positionSwap',
      teamId: 'home',
      playerAId: 'home-0',
      playerBId: 'home-1',
      videoTime: 50,
    });

    const before = computeLineup(home, [swap], videos, 49);
    expect(before.get('home-0')!.position).toBe('CB');
    expect(before.get('home-1')!.position).toBe('ST');

    const after = computeLineup(home, [swap], videos, 50);
    expect(after.get('home-0')).toEqual({ onPitch: true, position: 'ST' });
    expect(after.get('home-1')).toEqual({ onPitch: true, position: 'CB' });
  });

  it('applies changes in chronological (match-clock) order across periods, not array order', () => {
    const [home] = makeTeams();
    home.players.push(makePlayer('home', 2, 'A3'));
    home.players[0].position = 'CB';
    home.startingXI = ['home-0'];
    // v1: period 1, 1000s long; v2: period 2, starts at match-clock 1000.
    const videos = [makeVideo('v1', 0, 1000, 0), makeVideo('v2', 1, 1000, 0)];

    // home-2 subs in for home-1 during period 2 — but home-1 only becomes a
    // starter via the period-1 substitution below. Listed FIRST in the array
    // (reverse of chronological order) to prove sorting is by match clock.
    const step2 = makeSquadChange({
      type: 'substitution',
      teamId: 'home',
      playerOutId: 'home-1',
      playerInId: 'home-2',
      videoId: 'v2',
      videoTime: 50, // match clock 1050
    });
    const step1 = makeSquadChange({
      type: 'substitution',
      teamId: 'home',
      playerOutId: 'home-0',
      playerInId: 'home-1',
      videoId: 'v1',
      videoTime: 100, // match clock 100
    });

    const mid = computeLineup(home, [step2, step1], videos, 500);
    expect(mid.get('home-0')!.onPitch).toBe(false);
    expect(mid.get('home-1')).toEqual({ onPitch: true, position: 'CB' });
    expect(mid.get('home-2')!.onPitch).toBe(false);

    const final = computeLineup(home, [step2, step1], videos, 2000);
    expect(final.get('home-0')!.onPitch).toBe(false);
    expect(final.get('home-1')!.onPitch).toBe(false);
    expect(final.get('home-2')).toEqual({ onPitch: true, position: 'CB' });
  });

  it('skips a squad change naming a player no longer on the squad, rather than throwing', () => {
    const [home] = makeTeams();
    home.startingXI = ['home-0'];
    const ghostSub = makeSquadChange({
      type: 'substitution',
      teamId: 'home',
      playerOutId: 'home-0',
      playerInId: 'ghost',
      videoTime: 10,
    });
    expect(() => computeLineup(home, [ghostSub], [makeVideo('v1', 0, 100)], 100)).not.toThrow();
    const lineup = computeLineup(home, [ghostSub], [makeVideo('v1', 0, 100)], 100);
    expect(lineup.get('home-0')!.onPitch).toBe(true); // change skipped, starter stays on
  });

  it("ignores another team's squad changes", () => {
    const [home, away] = makeTeams();
    home.startingXI = ['home-0'];
    const awaySub = makeSquadChange({
      type: 'substitution',
      teamId: 'away',
      playerOutId: 'away-0',
      playerInId: 'away-1',
      videoTime: 10,
    });
    const lineup = computeLineup(home, [awaySub], [makeVideo('v1', 0, 100)], 100);
    expect(lineup.get('home-0')!.onPitch).toBe(true);
  });
});

describe('isLineupLocked', () => {
  function teamWith(startingXI: string[]): Team {
    const [home] = makeTeams();
    return { ...home, startingXI };
  }

  it('is unlocked below 11 starters', () => {
    expect(isLineupLocked(teamWith(Array.from({ length: 10 }, (_, i) => `p${i}`)))).toBe(false);
  });

  it('locks at exactly 11 starters', () => {
    expect(isLineupLocked(teamWith(Array.from({ length: 11 }, (_, i) => `p${i}`)))).toBe(true);
  });

  it('stays locked defensively above 11 (e.g. a hand-edited import)', () => {
    expect(isLineupLocked(teamWith(Array.from({ length: 12 }, (_, i) => `p${i}`)))).toBe(true);
  });
});

describe('activeRoster', () => {
  function bigTeam(nStarters: number, nBench: number): Team {
    const [home] = makeTeams();
    home.players = Array.from({ length: nStarters + nBench }, (_, i) => makePlayer('home', i, `P${i}`));
    home.startingXI = home.players.slice(0, nStarters).map((p) => p.id);
    return home;
  }

  it('is unrestricted (everyone) while the starting XI is not yet fully set', () => {
    const team = bigTeam(10, 2);
    const active = activeRoster(team, [], [], 0);
    expect(active.size).toBe(12);
  });

  it('restricts to the 11 on-pitch players once the starting XI is complete', () => {
    const team = bigTeam(11, 2);
    const active = activeRoster(team, [], [], 0);
    expect(active.size).toBe(11);
    for (const id of team.startingXI) expect(active.has(id)).toBe(true);
    for (const bench of team.players.slice(11)) expect(active.has(bench.id)).toBe(false);
  });

  it('follows a substitution: the sub becomes active, the player they replaced does not', () => {
    const team = bigTeam(11, 1);
    const benchId = team.players[11].id;
    const outId = team.startingXI[0];
    const videos = [makeVideo('v1', 0, 3000, 0)];
    const sub = makeSquadChange({
      type: 'substitution',
      teamId: 'home',
      playerOutId: outId,
      playerInId: benchId,
      videoTime: 200,
    });

    const before = activeRoster(team, [sub], videos, 100);
    expect(before.has(outId)).toBe(true);
    expect(before.has(benchId)).toBe(false);

    const after = activeRoster(team, [sub], videos, 300);
    expect(after.has(outId)).toBe(false);
    expect(after.has(benchId)).toBe(true);
    expect(after.size).toBe(11);
  });

  it('collapses to the one shared player for an anonymous team, ignoring any starting XI', () => {
    const team = bigTeam(11, 2);
    team.anonymous = true;
    const active = activeRoster(team, [], [], 0);
    expect(active).toEqual(new Set([team.players[0].id]));
  });

  it('an anonymous team with no players yet has an empty active roster', () => {
    const [home] = makeTeams();
    home.players = [];
    home.anonymous = true;
    expect(activeRoster(home, [], [], 0)).toEqual(new Set());
  });
});

describe('visibleRoster', () => {
  it('returns the full roster when the team tracks individual players', () => {
    const [home] = makeTeams();
    expect(visibleRoster(home)).toEqual(home.players);
  });

  it('returns only the first player when the team is anonymous', () => {
    const [home] = makeTeams();
    home.anonymous = true;
    expect(visibleRoster(home)).toEqual([home.players[0]]);
  });

  it('returns an empty list for an anonymous team with no players', () => {
    const [home] = makeTeams();
    home.players = [];
    home.anonymous = true;
    expect(visibleRoster(home)).toEqual([]);
  });
});
