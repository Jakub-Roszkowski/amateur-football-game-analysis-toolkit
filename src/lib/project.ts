import type { Player, Project, TeamId, VideoRef } from './types';
import { DEFAULT_PLAYBACK_SETTINGS } from './types';
import { DEFAULT_ACTION_BINDINGS, DEFAULT_POSSESSION_BINDINGS, defaultPlayerBind } from './input/keymap';
import { youTubeWatchUrl } from './video/youtube';

export function createProject(): Project {
  return {
    id: crypto.randomUUID(),
    name: 'New match',
    createdAt: new Date().toISOString(),
    pitch: { length: 105, width: 68 },
    videos: [],
    teams: [
      { id: 'home', name: 'Home', color: '#4da3ff', players: [], startingXI: [], anonymous: false },
      { id: 'away', name: 'Away', color: '#ff5d5d', players: [], startingXI: [], anonymous: false },
    ],
    actionBindings: { ...DEFAULT_ACTION_BINDINGS },
    squadChanges: [],
    possessionBindings: { ...DEFAULT_POSSESSION_BINDINGS },
    possessionChanges: [],
    playbackSettings: { ...DEFAULT_PLAYBACK_SETTINGS },
  };
}

export function createPlayer(teamId: TeamId, index: number): Player {
  return {
    id: crypto.randomUUID(),
    name: '',
    number: null,
    position: null,
    bind: defaultPlayerBind(teamId, index) ?? { code: 'F24', shift: false },
  };
}

function defaultPeriodLabel(order: number): string {
  return order === 0 ? '1st half' : order === 1 ? '2nd half' : `Part ${order + 1}`;
}

export function createVideoRef(fileName: string, fileSize: number, order: number): VideoRef {
  return {
    id: crypto.randomUUID(),
    sourceType: 'file',
    fileName,
    fileSize,
    order,
    periodLabel: defaultPeriodLabel(order),
    kickoffOffset: 0,
    duration: 0,
    gapBeforeSeconds: 0,
    homeAttack: order % 2 === 0 ? 'ltr' : 'rtl',
  };
}

export function createYouTubeVideoRef(youtubeId: string, order: number): VideoRef {
  return {
    id: crypto.randomUUID(),
    sourceType: 'youtube',
    youtubeId,
    fileName: youTubeWatchUrl(youtubeId),
    fileSize: 0,
    order,
    periodLabel: defaultPeriodLabel(order),
    kickoffOffset: 0,
    duration: 0,
    gapBeforeSeconds: 0,
    homeAttack: order % 2 === 0 ? 'ltr' : 'rtl',
  };
}

export const isFsAccessSupported = (): boolean =>
  typeof window !== 'undefined' && 'showOpenFilePicker' in window;
