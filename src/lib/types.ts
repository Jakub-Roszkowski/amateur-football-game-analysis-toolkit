export type TeamId = 'home' | 'away';

export type ActionType =
  | 'pass'
  | 'keyPass' // a pass creating a clear chance; behaves like a pass
  | 'shot'
  | 'offside'
  | 'groundDuel'
  | 'aerialDuel'
  | 'dribble' // explicit take-on: attacker vs defender, like a ground duel
  | 'pressingTrap' // a player triggers the press; successful = forced an error (not necessarily this player's own recovery — that's a separate tackle/interception)
  | 'clearance'
  | 'interception' // legacy only — no longer recordable; derived from failed passes
  | 'save'
  | 'foul'
  | 'turnover'; // manual possession loss (bad touch etc.)

/** Actions the user can actually select/bind ('interception' is derived). */
export type BindableAction = Exclude<ActionType, 'interception'>;

export interface Point {
  x: number; // meters along pitch length (0 = left goal line as drawn)
  y: number; // meters along pitch width (0 = top touchline as drawn)
}

/** Physical key binding: KeyboardEvent.code plus shift state. */
export interface KeyBind {
  code: string; // e.g. 'Digit1', 'KeyU'
  shift: boolean;
}

/** Tactical role, shown alongside the shirt number. */
export const POSITIONS = ['GK', 'RB', 'CB', 'LB', 'CDM', 'CM', 'CAM', 'RW', 'LW', 'ST'] as const;
export type Position = (typeof POSITIONS)[number];

export interface Player {
  id: string;
  name: string;
  number: number | null;
  position: Position | null;
  bind: KeyBind;
}

export interface Team {
  id: TeamId;
  name: string;
  color: string;
  players: Player[];
  /** Player ids on the pitch at kickoff (match clock 0). Locking (see
   * recorder/lineup.ts) only engages once this has exactly 11 entries. */
  startingXI: string[];
  /**
   * No individual players are tracked for this team — a single shared
   * shortcut (`players[0]`) tags everything for it, and mandatory
   * second-player prompts (fouls, duels, saves) auto-attribute to that
   * player instead of asking. Existing roster entries beyond the first
   * aren't deleted when this is turned on, just not individually taggable.
   */
  anonymous: boolean;
}

/** The players actually selectable for tagging right now — the full roster,
 * or just the one shared slot when the team is `anonymous`. */
export function visibleRoster(team: Team): Player[] {
  return team.anonymous ? team.players.slice(0, 1) : team.players;
}

export type SquadChangeType = 'substitution' | 'positionSwap';

/** A mid-match change to who's on the pitch, or who plays where. */
export interface SquadChange {
  id: string;
  teamId: TeamId;
  type: SquadChangeType;
  videoId: string;
  videoTime: number;
  /** substitution: bench player replaces an on-pitch player 1:1. */
  playerOutId?: string;
  playerInId?: string;
  /** positionSwap: two on-pitch players trade roles. */
  playerAId?: string;
  playerBId?: string;
  /**
   * Match-clock seconds to use instead of deriving one from
   * `videoId`/`videoTime` — for a change that happened during an untaped
   * gap, `videoTime` can only point at the nearest available frame (not the
   * real moment), so this lets the known real match time take precedence
   * wherever the change's clock is read (lineup, history, exports).
   */
  matchClockOverride?: number;
}

/** Who has the ball, or 'out' while it's out of play. */
export type PossessionState = TeamId | 'out';

/** A timestamped change of possession — the state holds from this moment
 * until the next entry (chronologically, by match clock). */
export interface PossessionChange {
  id: string;
  state: PossessionState;
  videoId: string;
  videoTime: number;
}

export type AttackDir = 'ltr' | 'rtl';

export interface VideoRef {
  id: string;
  /** 'file' when absent (projects saved before YouTube support). */
  sourceType?: 'file' | 'youtube';
  /** The 11-character YouTube video id, when sourceType is 'youtube'. */
  youtubeId?: string;
  /** For files: the on-disk name. For YouTube: a display label/URL. */
  fileName: string;
  fileSize: number;
  order: number;
  periodLabel: string;
  /** Seconds into the file where play starts (kickoff). */
  kickoffOffset: number;
  /** Cached duration in seconds (0 until first load). */
  duration: number;
  /**
   * Real match-clock seconds that elapsed before this video's footage
   * starts but weren't captured by any video (e.g. a recording gap from
   * equipment failure) — added to the match clock on top of the previous
   * periods' played time. Absent/0 for videos with no such gap.
   */
  gapBeforeSeconds?: number;
  /** Which way the home team attacks in this period, as drawn on the pitch. */
  homeAttack: AttackDir;
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  pitch: { length: number; width: number };
  videos: VideoRef[];
  teams: [Team, Team];
  /** Action -> key code (actions never use shift). */
  actionBindings: Record<BindableAction, string>;
  /** Mid-match substitutions and on-pitch position swaps, both teams. */
  squadChanges: SquadChange[];
  /** Possession -> key code — a separate bind set from players/actions. */
  possessionBindings: Record<PossessionState, string>;
  /** Chronological log of who had the ball (see PossessionState). */
  possessionChanges: PossessionChange[];
  playbackSettings: PlaybackSettings;
}

/** Tunable transport behavior — not physical keybinds, but related settings. */
export interface PlaybackSettings {
  /** Seconds Shift+Arrow jumps. Plain Arrow always steps one frame. */
  arrowStepSeconds: number;
}

export const DEFAULT_PLAYBACK_SETTINGS: PlaybackSettings = {
  arrowStepSeconds: 1,
};

/** Freeze frame captured while recording a shot, used for the xG model. */
export interface ShotContext {
  /** Opposing outfield players at the moment of the shot (pitch coords). */
  defenders: Point[];
  /** The opposing goalkeeper (pitch coords), if placed. */
  keeper?: Point;
}

export type ShotTarget =
  | { gx: number; gy: number } // meters in goal-mouth frame: gx from left post, gy above ground
  | { miss: 'wide-left' | 'wide-right' | 'high' }
  | { blocked: true }; // blocked before reaching the goal — no direction recorded

export interface MatchEvent {
  id: string;
  type: ActionType;
  videoId: string;
  videoTime: number;
  teamId: TeamId;
  playerId: string;
  /** Keeper / fouler / duel opponent / pass recipient. */
  secondPlayerId?: string;
  successful: boolean;
  start: Point;
  end?: Point;
  shotTarget?: ShotTarget;
  shotContext?: ShotContext;
  /**
   * How a failed pass ended: intercepted by `secondPlayerId`, or out of
   * bounds. Absent on successful passes and pre-migration events.
   */
  passOutcome?: 'intercepted' | 'out';
  /** Marked in the editor: this failed action was a serious mistake. */
  seriousMistake?: boolean;
}

/** Pass-like actions share the pass recording flow and pass metrics. */
export function isPassLike(t: ActionType): boolean {
  return t === 'pass' || t === 'keyPass';
}

export function isYouTubeVideo(v: VideoRef): boolean {
  return v.sourceType === 'youtube';
}

export function otherTeam(id: TeamId): TeamId {
  return id === 'home' ? 'away' : 'home';
}

export function attackDirOf(video: VideoRef, teamId: TeamId): AttackDir {
  if (teamId === 'home') return video.homeAttack;
  return video.homeAttack === 'ltr' ? 'rtl' : 'ltr';
}
