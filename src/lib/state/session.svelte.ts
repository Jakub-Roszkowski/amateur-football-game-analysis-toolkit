import type { MatchEvent, PossessionChange, PossessionState, Project, TeamId } from '../types';
import { DEFAULT_PLAYBACK_SETTINGS, otherTeam } from '../types';
import {
  emptyDraft,
  reduceDraft,
  type DraftInput,
  type DraftState,
} from '../recorder/draft-machine';
import { ACTION_DEFS } from '../recorder/action-defs';
import {
  buildKeymap,
  DEFAULT_ACTION_BINDINGS,
  DEFAULT_POSSESSION_BINDINGS,
  type KeyTarget,
} from '../input/keymap';
import { activeRoster } from '../recorder/lineup';
import { currentPossession } from '../recorder/possession';
import { matchClock } from '../video/playlist';
import * as db from '../db/db';
import { migrateInterceptions } from '../migrate';
import { videoCtl } from './videoctl.svelte';
import { t } from '../i18n/translations';

export type Screen = 'projects' | 'setup' | 'record';

/** Which events the timeline and the pitch overlay display. */
export type EventFilter = 'all' | 'home' | 'away' | 'last';

type UndoOp =
  | { type: 'add'; event: MatchEvent }
  | { type: 'delete'; event: MatchEvent }
  | { type: 'update'; before: MatchEvent; after: MatchEvent }
  | { type: 'possession'; change: PossessionChange };

class Session {
  screen = $state<Screen>('projects');
  /** Where the setup wizard should return to when done. */
  setupReturn = $state<'projects' | 'record'>('projects');
  project = $state<Project | null>(null);
  events = $state<MatchEvent[]>([]);
  /** videoId -> object URL for videos that resolved to a readable file. */
  videoUrls = $state<Record<string, string>>({});
  currentVideoId = $state<string | null>(null);
  view = $state<'record' | 'stats'>('record');

  draft = $state<DraftState>(emptyDraft());
  draftError = $state('');
  eventFilter = $state<EventFilter>('all');
  eventsBrowserOpen = $state(false);
  lastEventId = $state<string | null>(null);
  editingEvent = $state<MatchEvent | null>(null);
  /** Set to a team id to open the squad-changes (substitution/swap) modal. */
  squadChangeTeamId = $state<TeamId | null>(null);

  undoStack = $state<UndoOp[]>([]);
  redoStack = $state<UndoOp[]>([]);

  toastMsg = $state('');
  private toastTimer: ReturnType<typeof setTimeout> | undefined;
  private errorTimer: ReturnType<typeof setTimeout> | undefined;

  /** Keys only bind players currently on the pitch, once a team's starting
   * XI lock has engaged (see recorder/lineup.ts) — otherwise unrestricted. */
  keymap: Map<string, KeyTarget> = $derived.by(() => {
    if (!this.project) return new Map();
    const clock = this.currentVideoId
      ? matchClock(this.project.videos, this.currentVideoId, videoCtl.currentTime)
      : 0;
    const active = new Map(
      this.project.teams.map(
        (team) => [team.id, activeRoster(team, this.project!.squadChanges, this.project!.videos, clock)] as const,
      ),
    );
    return buildKeymap(this.project, active);
  });

  /** Who has the ball right now, at the current video position — null until
   * the first possession key is pressed. */
  possession: PossessionState | null = $derived.by(() => {
    if (!this.project) return null;
    const clock = this.currentVideoId
      ? matchClock(this.project.videos, this.currentVideoId, videoCtl.currentTime)
      : 0;
    return currentPossession(this.project.possessionChanges, this.project.videos, clock);
  });

  toast(msg: string): void {
    this.toastMsg = msg;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toastMsg = ''), 3500);
  }

  private flashError(msg: string): void {
    this.draftError = msg;
    clearTimeout(this.errorTimer);
    this.errorTimer = setTimeout(() => (this.draftError = ''), 2500);
  }

  /** Route an input through the draft state machine; commit if it completes. */
  dispatch(input: DraftInput): void {
    const result = reduceDraft(this.draft, input);
    this.draft = result.state;
    if (result.error) this.flashError(result.error);
    else this.draftError = '';
    if (result.commit) {
      const event: MatchEvent = { id: crypto.randomUUID(), ...result.commit };
      this.events.push(event);
      this.lastEventId = event.id;
      this.pushUndo({ type: 'add', event });
      this.persistEvent(event);
    }
    this.autoResolveAnonymousDraft();
  }

  /**
   * A mandatory second player (foul, ground/aerial duel, dribble, or a
   * shot's saver/blocker), or a failed pass's interceptor, that belongs to
   * a team with no individual players tracked auto-attributes to that
   * team's one shared player instead of waiting for a key press or an
   * intercepted/out-of-bounds choice — the whole point of that flag.
   */
  private autoResolveAnonymousDraft(): void {
    if (!this.draft.teamId) return;
    if (this.draft.phase === 'awaitSecondPlayer' && this.draft.action) {
      const def = ACTION_DEFS[this.draft.action];
      const wantTeamId =
        def.secondPlayerTeam === 'same' ? this.draft.teamId : otherTeam(this.draft.teamId);
      this.autoDispatchGeneric(wantTeamId);
    } else if (this.draft.phase === 'awaitPassOutcome') {
      // A failed pass's interceptor is always the other team — treated as
      // intercepted rather than out of bounds, since that distinction isn't
      // worth tracking against a team you're not naming players for either.
      this.autoDispatchGeneric(otherTeam(this.draft.teamId));
    }
  }

  private autoDispatchGeneric(teamId: TeamId): void {
    const team = this.project?.teams.find((tm) => tm.id === teamId);
    const generic = team?.anonymous ? team.players[0] : undefined;
    if (generic) this.dispatch({ kind: 'player', teamId, playerId: generic.id });
  }

  /**
   * Set who has the ball right now — a separate bind set from
   * players/actions, independent of any in-progress event draft. A no-op if
   * that's already the current state (holds until one of the other two keys
   * is pressed, per the possession bar's whole point).
   */
  setPossession(state: PossessionState): void {
    if (!this.project || !this.currentVideoId) {
      this.toast(t('record.toast.loadVideoFirst'));
      return;
    }
    if (this.possession === state) return;
    const change: PossessionChange = {
      id: crypto.randomUUID(),
      state,
      videoId: this.currentVideoId,
      videoTime: videoCtl.preciseTime(),
    };
    this.project.possessionChanges.push(change);
    this.pushUndo({ type: 'possession', change });
    this.saveProjectMeta();
  }

  cancelDraft(): void {
    this.draft = emptyDraft();
    this.draftError = '';
  }

  private pushUndo(op: UndoOp): void {
    this.undoStack.push(op);
    if (this.undoStack.length > 200) this.undoStack.shift();
    this.redoStack = [];
  }

  private persistEvent(event: MatchEvent): void {
    if (!this.project) return;
    db.putEvent(this.project.id, $state.snapshot(event) as MatchEvent).catch((err) => {
      console.error(err);
      this.toast(t('record.toast.saveEventFailed'));
    });
  }

  private unpersistEvent(eventId: string): void {
    if (!this.project) return;
    db.deleteEvent(this.project.id, eventId).catch((err) => {
      console.error(err);
      this.toast(t('record.toast.updateStorageFailed'));
    });
  }

  deleteEvent(event: MatchEvent): void {
    const snapshot = $state.snapshot(event) as MatchEvent;
    this.events = this.events.filter((e) => e.id !== event.id);
    this.pushUndo({ type: 'delete', event: snapshot });
    this.unpersistEvent(event.id);
    if (this.editingEvent?.id === event.id) this.editingEvent = null;
  }

  updateEvent(before: MatchEvent, after: MatchEvent): void {
    const i = this.events.findIndex((e) => e.id === before.id);
    if (i === -1) return;
    this.events[i] = after;
    this.pushUndo({
      type: 'update',
      before: $state.snapshot(before) as MatchEvent,
      after: $state.snapshot(after) as MatchEvent,
    });
    this.persistEvent(after);
  }

  undo(): void {
    const op = this.undoStack.pop();
    if (!op) return;
    this.redoStack.push(op);
    this.applyInverse(op);
  }

  redo(): void {
    const op = this.redoStack.pop();
    if (!op) return;
    this.undoStack.push(op);
    this.applyForward(op);
  }

  private applyInverse(op: UndoOp): void {
    switch (op.type) {
      case 'add':
        this.events = this.events.filter((e) => e.id !== op.event.id);
        this.unpersistEvent(op.event.id);
        break;
      case 'delete':
        this.events.push(op.event);
        this.persistEvent(op.event);
        break;
      case 'update': {
        const i = this.events.findIndex((e) => e.id === op.before.id);
        if (i !== -1) this.events[i] = op.before;
        this.persistEvent(op.before);
        break;
      }
      case 'possession':
        this.project!.possessionChanges = this.project!.possessionChanges.filter(
          (c) => c.id !== op.change.id,
        );
        this.saveProjectMeta();
        break;
    }
  }

  private applyForward(op: UndoOp): void {
    switch (op.type) {
      case 'add':
        this.events.push(op.event);
        this.persistEvent(op.event);
        break;
      case 'delete':
        this.events = this.events.filter((e) => e.id !== op.event.id);
        this.unpersistEvent(op.event.id);
        break;
      case 'update': {
        const i = this.events.findIndex((e) => e.id === op.after.id);
        if (i !== -1) this.events[i] = op.after;
        this.persistEvent(op.after);
        break;
      }
      case 'possession':
        this.project!.possessionChanges.push(op.change);
        this.saveProjectMeta();
        break;
    }
  }

  saveProjectMeta(): void {
    if (!this.project) return;
    db.saveProject($state.snapshot(this.project) as Project).catch((err) => {
      console.error(err);
      this.toast(t('record.toast.saveProjectFailed'));
    });
  }

  /** Enter a project: load events + resolve video files. Returns missing videoIds. */
  async enterProject(project: Project): Promise<string[]> {
    this.closeProject();
    // Projects saved before newer actions existed get default keys for them.
    project.actionBindings = { ...DEFAULT_ACTION_BINDINGS, ...project.actionBindings };
    // Projects saved before positions/lineups existed get unrestricted defaults.
    for (const team of project.teams) {
      team.startingXI ??= [];
      team.anonymous ??= false;
      for (const p of team.players) p.position ??= null;
    }
    project.squadChanges ??= [];
    project.possessionBindings = { ...DEFAULT_POSSESSION_BINDINGS, ...project.possessionBindings };
    project.possessionChanges ??= [];
    project.playbackSettings = { ...DEFAULT_PLAYBACK_SETTINGS, ...project.playbackSettings };
    this.project = project;
    const raw = await db.getEvents(project.id);
    const mig = migrateInterceptions(raw, project.videos);
    this.events = mig.events;
    if (mig.changed.length > 0 || mig.removedIds.length > 0) {
      try {
        for (const e of mig.changed) await db.putEvent(project.id, e);
        for (const id of mig.removedIds) await db.deleteEvent(project.id, id);
        this.toast(t('record.toast.migrated', { count: mig.removedIds.length }));
      } catch (err) {
        console.error('migration persist failed', err);
      }
    }
    const missing: string[] = [];
    for (const video of project.videos) {
      if (video.sourceType === 'youtube') continue; // streamed, nothing to resolve
      const ok = await this.resolveVideo(video.id);
      if (!ok) missing.push(video.id);
    }
    const first = [...project.videos].sort((a, b) => a.order - b.order)[0];
    this.currentVideoId = first ? first.id : null;
    this.undoStack = [];
    this.redoStack = [];
    this.draft = emptyDraft();
    this.view = 'record';
    return missing;
  }

  /** Try to produce an object URL for a stored video handle. */
  async resolveVideo(videoId: string): Promise<boolean> {
    if (!this.project) return false;
    const video = this.project.videos.find((v) => v.id === videoId);
    if (!video) return false;
    if (video.sourceType === 'youtube') return true;
    try {
      const handle = await db.getHandle(this.project.id, videoId);
      if (!handle) return false;
      let perm = await handle.queryPermission({ mode: 'read' });
      if (perm === 'prompt') perm = await handle.requestPermission({ mode: 'read' });
      if (perm !== 'granted') return false;
      const file = await handle.getFile();
      const url = URL.createObjectURL(file);
      const old = this.videoUrls[videoId];
      if (old) URL.revokeObjectURL(old);
      this.videoUrls[videoId] = url;
      if (video.duration === 0) {
        const duration = await probeDuration(url);
        if (duration > 0) {
          video.duration = duration;
          this.saveProjectMeta();
        }
      }
      return true;
    } catch (err) {
      console.error('resolveVideo failed', err);
      return false;
    }
  }

  /** Ask the user to locate a video file again; verifies name/size. */
  async relinkVideo(videoId: string): Promise<boolean> {
    if (!this.project) return false;
    const video = this.project.videos.find((v) => v.id === videoId);
    if (!video || video.sourceType === 'youtube') return false;
    const picked = await window
      .showOpenFilePicker({
        types: [{ description: t('common.videoFileType'), accept: { 'video/*': ['.mp4', '.m4v', '.webm', '.mov'] } }],
      })
      .catch(() => null);
    if (!picked || !picked[0]) return false;
    const handle = picked[0];
    const file = await handle.getFile();
    if (file.name !== video.fileName || file.size !== video.fileSize) {
      const ok = window.confirm(
        t('record.confirm.fileMismatch', {
          newName: file.name,
          newSize: file.size,
          oldName: video.fileName,
          oldSize: video.fileSize,
        }),
      );
      if (!ok) return false;
      video.fileName = file.name;
      video.fileSize = file.size;
      video.duration = 0;
      this.saveProjectMeta();
    }
    await db.saveHandle(this.project.id, videoId, handle);
    return this.resolveVideo(videoId);
  }

  closeProject(): void {
    for (const url of Object.values(this.videoUrls)) URL.revokeObjectURL(url);
    this.videoUrls = {};
    this.project = null;
    this.events = [];
    this.currentVideoId = null;
    this.draft = emptyDraft();
    this.undoStack = [];
    this.redoStack = [];
    this.editingEvent = null;
    this.lastEventId = null;
    this.squadChangeTeamId = null;
    videoCtl.videoId = null;
    videoCtl.el = null;
    videoCtl.adapter = null;
  }
}

export async function probeDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const el = document.createElement('video');
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      const d = el.duration;
      el.src = '';
      resolve(Number.isFinite(d) ? d : 0);
    };
    el.onerror = () => resolve(0);
    el.src = url;
  });
}

export const session = new Session();
