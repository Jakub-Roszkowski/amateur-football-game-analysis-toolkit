import type { ActionType, BindableAction } from '../types';
import { t, type TranslationKey } from '../i18n/translations';

export type FinishMode = 'none' | 'endPoint' | 'secondPlayer' | 'goalModal';

export interface ActionDef {
  label: string;
  finish: FinishMode;
  /** Whether a second player may/must be attached while finishing. */
  secondPlayer: 'none' | 'optional' | 'required';
  /** Which team the second player must belong to, relative to the primary. */
  secondPlayerTeam: 'same' | 'other';
  /** HUD hints. */
  successHint: string;
  failHint: string;
  /** Success-agnostic: either mouse button records it, no outcome shown. */
  neutralOutcome?: boolean;
}

/**
 * Declarative behavior of each action in the recorder. The primary player is
 * always the attacker; for fouls, the player who was fouled.
 */
export const ACTION_DEFS: Record<ActionType, ActionDef> = {
  pass: {
    label: 'Pass',
    finish: 'endPoint',
    secondPlayer: 'optional', // recipient (success) / interceptor (failure)
    secondPlayerTeam: 'same',
    successHint: 'completed',
    failHint: 'intercepted / out of bounds',
  },
  keyPass: {
    label: 'Key pass',
    finish: 'endPoint',
    secondPlayer: 'optional', // recipient (success) / interceptor (failure)
    secondPlayerTeam: 'same',
    successHint: 'completed',
    failHint: 'intercepted / out of bounds',
  },
  shot: {
    label: 'Shot',
    finish: 'goalModal',
    secondPlayer: 'optional', // keeper / blocker
    secondPlayerTeam: 'other',
    successHint: 'goal',
    failHint: 'saved / off target',
  },
  offside: {
    label: 'Offside',
    finish: 'none',
    secondPlayer: 'none',
    secondPlayerTeam: 'same',
    successHint: 'offside',
    failHint: 'offside',
  },
  groundDuel: {
    label: 'Ground duel',
    finish: 'secondPlayer',
    secondPlayer: 'required', // defender
    secondPlayerTeam: 'other',
    successHint: 'attacker won (dribble)',
    failHint: 'defender won (tackle)',
  },
  aerialDuel: {
    label: 'Aerial duel',
    finish: 'secondPlayer',
    secondPlayer: 'required',
    secondPlayerTeam: 'other',
    successHint: 'first player won',
    failHint: 'first player lost',
  },
  dribble: {
    label: 'Dribble',
    finish: 'secondPlayer',
    secondPlayer: 'required', // the defender taken on
    secondPlayerTeam: 'other',
    successHint: 'beat the defender',
    failHint: 'tackled (turnover)',
  },
  pressingTrap: {
    label: 'Pressing trap',
    finish: 'none',
    secondPlayer: 'none',
    secondPlayerTeam: 'same',
    // Success means the coordinated press forced an error somewhere in the
    // sequence — not necessarily that this specific player won the ball
    // (that's a separate tackle/interception event, logged on its own).
    successHint: 'forced an error',
    failHint: 'bypassed',
  },
  clearance: {
    label: 'Clearance',
    finish: 'none',
    secondPlayer: 'none',
    secondPlayerTeam: 'same',
    successHint: 'cleared',
    failHint: 'failed',
  },
  // Legacy: no longer recordable (interceptions are derived from failed
  // passes). Kept so old events still render before migration.
  interception: {
    label: 'Interception',
    finish: 'none',
    secondPlayer: 'none',
    secondPlayerTeam: 'same',
    successHint: 'intercepted',
    failHint: 'failed',
  },
  save: {
    label: 'Save',
    finish: 'none',
    secondPlayer: 'none',
    secondPlayerTeam: 'other',
    successHint: 'saved',
    failHint: 'not held',
  },
  foul: {
    label: 'Foul',
    finish: 'secondPlayer',
    secondPlayer: 'required', // the player committing the foul
    secondPlayerTeam: 'other',
    successHint: 'foul won',
    failHint: 'foul won',
  },
  turnover: {
    label: 'Turnover',
    finish: 'none',
    secondPlayer: 'none',
    secondPlayerTeam: 'same',
    successHint: 'possession lost',
    failHint: 'possession lost',
    neutralOutcome: true,
  },
};

export const ACTION_ORDER: BindableAction[] = [
  'shot', 'pass', 'keyPass', 'offside', 'groundDuel', 'aerialDuel', 'dribble',
  'pressingTrap', 'clearance', 'save', 'foul', 'turnover',
];

/**
 * `ActionDef.label`/`successHint`/`failHint` above stay fixed English —
 * `src/lib/export/tables.ts` writes them into CSV/XLSX/JSON exports, a data
 * contract that must not change with the UI language. These translated
 * variants are what every on-screen component should read instead.
 */
const ACTION_LABEL_KEY: Record<ActionType, TranslationKey> = {
  pass: 'action.pass.label',
  keyPass: 'action.keyPass.label',
  shot: 'action.shot.label',
  offside: 'action.offside.label',
  groundDuel: 'action.groundDuel.label',
  aerialDuel: 'action.aerialDuel.label',
  dribble: 'action.dribble.label',
  pressingTrap: 'action.pressingTrap.label',
  clearance: 'action.clearance.label',
  interception: 'action.interception.label',
  save: 'action.save.label',
  foul: 'action.foul.label',
  turnover: 'action.turnover.label',
};

const ACTION_SUCCESS_HINT_KEY: Record<ActionType, TranslationKey> = {
  pass: 'action.pass.success',
  keyPass: 'action.keyPass.success',
  shot: 'action.shot.success',
  offside: 'action.offside.success',
  groundDuel: 'action.groundDuel.success',
  aerialDuel: 'action.aerialDuel.success',
  dribble: 'action.dribble.success',
  pressingTrap: 'action.pressingTrap.success',
  clearance: 'action.clearance.success',
  interception: 'action.interception.success',
  save: 'action.save.success',
  foul: 'action.foul.success',
  turnover: 'action.turnover.success',
};

const ACTION_FAIL_HINT_KEY: Record<ActionType, TranslationKey> = {
  pass: 'action.pass.fail',
  keyPass: 'action.keyPass.fail',
  shot: 'action.shot.fail',
  offside: 'action.offside.fail',
  groundDuel: 'action.groundDuel.fail',
  aerialDuel: 'action.aerialDuel.fail',
  dribble: 'action.dribble.fail',
  pressingTrap: 'action.pressingTrap.fail',
  clearance: 'action.clearance.fail',
  interception: 'action.interception.fail',
  save: 'action.save.fail',
  foul: 'action.foul.fail',
  turnover: 'action.turnover.fail',
};

/** Translated action label for on-screen display (export keeps `.label` fixed English). */
export function actionLabel(action: ActionType): string {
  return t(ACTION_LABEL_KEY[action]);
}

/** Translated success-outcome hint for on-screen display. */
export function actionSuccessHint(action: ActionType): string {
  return t(ACTION_SUCCESS_HINT_KEY[action]);
}

/** Translated failure-outcome hint for on-screen display. */
export function actionFailHint(action: ActionType): string {
  return t(ACTION_FAIL_HINT_KEY[action]);
}
