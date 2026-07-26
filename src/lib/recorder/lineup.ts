import type { Position, SquadChange, Team, VideoRef } from '../types';
import { visibleRoster } from '../types';
import { matchClock } from '../video/playlist';

export interface LineupEntry {
  onPitch: boolean;
  position: Position | null;
}

/**
 * A team's lineup only locks event tagging once its starting XI is fully
 * set — a partially configured one (e.g. 5 picked) must never silently lock
 * out real starters, so it behaves exactly like an unset one (unrestricted).
 * `>=` rather than `===` guards against a hand-edited/imported project with
 * more than 11 ids; the setup wizard is what actually caps picks at 11.
 */
export function isLineupLocked(team: Team): boolean {
  return team.startingXI.length >= 11;
}

/**
 * Who's on the pitch, and in what role, at a given match-clock time (in
 * seconds — see video/playlist.ts). Starts from the team's starting XI and
 * replays its squad changes in chronological order (by match clock, not
 * array order) up to `atClock`. Changes naming a player id that isn't on the
 * team (removed from the squad since) are skipped rather than throwing.
 */
export function computeLineup(
  team: Team,
  squadChanges: SquadChange[],
  videos: VideoRef[],
  atClock: number,
): Map<string, LineupEntry> {
  const lineup = new Map<string, LineupEntry>();
  for (const p of team.players) {
    lineup.set(p.id, { onPitch: team.startingXI.includes(p.id), position: p.position });
  }

  const changes = squadChanges
    .filter((c) => c.teamId === team.id)
    .map((c) => ({ c, clock: matchClock(videos, c.videoId, c.videoTime) }))
    .filter(({ clock }) => clock <= atClock)
    .sort((a, b) => a.clock - b.clock);

  for (const { c } of changes) {
    if (c.type === 'substitution') {
      const out = c.playerOutId ? lineup.get(c.playerOutId) : undefined;
      const inn = c.playerInId ? lineup.get(c.playerInId) : undefined;
      if (!out || !inn) continue;
      inn.onPitch = true;
      inn.position = out.position;
      out.onPitch = false;
    } else {
      const a = c.playerAId ? lineup.get(c.playerAId) : undefined;
      const b = c.playerBId ? lineup.get(c.playerBId) : undefined;
      if (!a || !b) continue;
      [a.position, b.position] = [b.position, a.position];
    }
  }

  return lineup;
}

/**
 * Players eligible for event tagging right now: everyone, if the starting XI
 * isn't fully configured yet (today's unrestricted behavior); otherwise only
 * those currently on the pitch per `computeLineup`.
 */
export function activeRoster(
  team: Team,
  squadChanges: SquadChange[],
  videos: VideoRef[],
  atClock: number,
): Set<string> {
  // No individual players tracked for this team — the one shared slot is
  // always "active", regardless of any starting XI/lineup lock.
  if (team.anonymous) return new Set(visibleRoster(team).map((p) => p.id));
  if (!isLineupLocked(team)) return new Set(team.players.map((p) => p.id));
  const lineup = computeLineup(team, squadChanges, videos, atClock);
  const active = new Set<string>();
  for (const [id, entry] of lineup) if (entry.onPitch) active.add(id);
  return active;
}
