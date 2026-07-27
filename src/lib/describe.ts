import type { MatchEvent, Project } from './types';
import { isPassLike } from './types';
import { ACTION_DEFS, actionLabel, actionSuccessHint, actionFailHint } from './recorder/action-defs';
import { playerById, shotIsOnTarget } from './stats/aggregate';
import { formatClock, matchClock } from './video/playlist';
import { xgForEvent } from './stats/xg';
import { xtForPass } from './stats/xt';
import { t } from './i18n/translations';

/** Structured event details for the marker popup. */
export interface EventDetails {
  title: string;
  outcome?: { text: string; good: boolean };
  lines: string[];
}

/** Translated shot placement — where it went, or how it failed. */
export function shotPlacementLabel(e: MatchEvent): string {
  const target = e.shotTarget;
  if (!target) return '';
  if ('miss' in target) {
    return target.miss === 'high'
      ? t('describe.shot.missHigh')
      : target.miss === 'wide-left'
        ? t('describe.shot.missWideLeft')
        : t('describe.shot.missWideRight');
  }
  if ('blocked' in target) return t('describe.shot.blocked');
  return e.successful
    ? t('describe.shot.goal')
    : shotIsOnTarget(e)
      ? t('describe.shot.onTarget')
      : t('describe.shot.offTarget');
}

export function eventDetails(e: MatchEvent, project: Project): EventDetails {
  const def = ACTION_DEFS[e.type];
  const video = project.videos.find((v) => v.id === e.videoId);
  const clock = formatClock(matchClock(project.videos, e.videoId, e.videoTime));
  const team = project.teams.find((tm) => tm.id === e.teamId);
  const player = playerById(project.teams, e.playerId);
  const second = e.secondPlayerId ? playerById(project.teams, e.secondPlayerId) : undefined;

  const lines: string[] = [
    `⏱ ${clock}${video ? ` · ${video.periodLabel}` : ''}`,
    `${team?.name ?? '?'}: ${player?.name || t('common.unnamed')}${
      second ? ` → ${second.name || t('common.unnamed')}` : ''
    }`,
  ];

  const outcome = def.neutralOutcome
    ? undefined
    : e.successful
      ? { text: `✓ ${actionSuccessHint(e.type)}`, good: true }
      : { text: `✗ ${actionFailHint(e.type)}`, good: false };

  if (e.type === 'shot') {
    const placement = shotPlacementLabel(e);
    if (placement) lines.push(`🎯 ${placement}`);
    const xg = xgForEvent(e, project.videos, project.pitch);
    if (xg !== null) lines.push(`xG ${xg.toFixed(2)}`);
  }

  if (isPassLike(e.type)) {
    if (!e.successful && e.passOutcome) {
      lines.push(
        e.passOutcome === 'out'
          ? `⤫ ${t('describe.pass.outOfBoundsLong')}`
          : `⤞ ${t('describe.pass.intercepted')}`,
      );
    }
    const xt = xtForPass(e, project.videos, project.pitch);
    if (xt !== null) lines.push(`xT ${xt >= 0 ? '+' : ''}${xt.toFixed(3)}`);
  }

  if (e.seriousMistake) lines.push(`⚠ ${t('describe.mistake')}`);

  return { title: actionLabel(e.type), outcome, lines };
}
