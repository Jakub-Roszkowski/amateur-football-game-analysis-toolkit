import { describe, expect, it } from 'vitest';
import {
  buildKeymap,
  defaultPlayerBind,
  findConflicts,
  resolveKey,
  bindLabel,
  keyLabel,
  mouseCode,
  RESERVED_MOUSE_BUTTONS,
} from '../src/lib/input/keymap';
import type { TeamId } from '../src/lib/types';
import { makeProject } from './helpers';

describe('keymap', () => {
  it('assigns default keys: digits then right-hand letters, shift for away team', () => {
    expect(defaultPlayerBind('home', 0)).toEqual({ code: 'Digit1', shift: false });
    expect(defaultPlayerBind('home', 9)).toEqual({ code: 'Digit0', shift: false });
    expect(defaultPlayerBind('home', 10)).toEqual({ code: 'KeyU', shift: false });
    expect(defaultPlayerBind('home', 18)).toEqual({ code: 'KeyM', shift: false });
    expect(defaultPlayerBind('away', 0)).toEqual({ code: 'Digit1', shift: true });
    expect(defaultPlayerBind('home', 19)).toBeNull();
  });

  it('resolves physical keys with and without shift to the right team', () => {
    const project = makeProject();
    const map = buildKeymap(project);

    expect(resolveKey(map, { code: 'Digit1', shiftKey: false })).toEqual({
      kind: 'player',
      teamId: 'home',
      playerId: 'home-0',
    });
    // Shift+1 produces key '!' but code 'Digit1' — must hit the away player.
    expect(resolveKey(map, { code: 'Digit1', shiftKey: true })).toEqual({
      kind: 'player',
      teamId: 'away',
      playerId: 'away-0',
    });
    expect(resolveKey(map, { code: 'KeyQ', shiftKey: false })).toEqual({
      kind: 'action',
      action: 'shot',
    });
    expect(resolveKey(map, { code: 'KeyH', shiftKey: false })).toBeUndefined();
  });

  it('resolves the possession bind set independently of players/actions', () => {
    const project = makeProject();
    const map = buildKeymap(project);

    expect(resolveKey(map, { code: 'KeyC', shiftKey: false })).toEqual({
      kind: 'possession',
      state: 'home',
    });
    expect(resolveKey(map, { code: 'KeyV', shiftKey: false })).toEqual({
      kind: 'possession',
      state: 'away',
    });
    expect(resolveKey(map, { code: 'KeyB', shiftKey: false })).toEqual({
      kind: 'possession',
      state: 'out',
    });
  });

  it('omits keys for players outside the active roster, leaving the other team unaffected', () => {
    const project = makeProject();
    // away has no entry -> unrestricted
    const active = new Map<TeamId, Set<string>>([['home', new Set(['home-1'])]]);
    const map = buildKeymap(project, active);

    expect(resolveKey(map, { code: 'Digit1', shiftKey: false })).toBeUndefined(); // home-0, benched
    expect(resolveKey(map, { code: 'Digit2', shiftKey: false })).toEqual({
      kind: 'player',
      teamId: 'home',
      playerId: 'home-1',
    });
    expect(resolveKey(map, { code: 'Digit1', shiftKey: true })).toEqual({
      kind: 'player',
      teamId: 'away',
      playerId: 'away-0',
    });
  });

  it('detects conflicts between players and action keys', () => {
    const project = makeProject();
    expect(findConflicts(project).size).toBe(0);

    // Bind a home player to the shot action key.
    project.teams[0].players[0].bind = { code: 'KeyQ', shift: false };
    const conflicts = findConflicts(project);
    expect(conflicts.size).toBe(1);
    expect([...conflicts.values()][0]).toHaveLength(2);
  });

  it('detects conflicts involving the possession bind set too', () => {
    const project = makeProject();
    project.possessionBindings.out = project.possessionBindings.home; // collide with itself
    const conflicts = findConflicts(project);
    expect(conflicts.size).toBe(1);
    expect([...conflicts.values()][0]).toEqual(
      expect.arrayContaining(['possession: home', 'possession: out']),
    );
  });

  it('renders human labels', () => {
    expect(bindLabel({ code: 'Digit1', shift: false })).toBe('1');
    expect(bindLabel({ code: 'KeyU', shift: true })).toBe('⇧U');
  });

  it('resolves a mouse button bound to a player key, alongside keyboard binds', () => {
    const project = makeProject();
    project.teams[0].players[0].bind = { code: mouseCode(3), shift: false };
    const map = buildKeymap(project);

    expect(resolveKey(map, { code: mouseCode(3), shiftKey: false })).toEqual({
      kind: 'player',
      teamId: 'home',
      playerId: 'home-0',
    });
    // The original keyboard code stays free — it moved, not duplicated.
    expect(resolveKey(map, { code: 'Digit1', shiftKey: false })).toBeUndefined();
  });

  it('reserves left/right mouse buttons — never offered for binding', () => {
    expect(RESERVED_MOUSE_BUTTONS.has(0)).toBe(true);
    expect(RESERVED_MOUSE_BUTTONS.has(2)).toBe(true);
    expect(RESERVED_MOUSE_BUTTONS.has(1)).toBe(false);
    expect(RESERVED_MOUSE_BUTTONS.has(3)).toBe(false);
    expect(RESERVED_MOUSE_BUTTONS.has(4)).toBe(false);
  });

  it('renders human labels for mouse buttons', () => {
    expect(keyLabel(mouseCode(1))).toBe('MMB');
    expect(keyLabel(mouseCode(3))).toBe('M4');
    expect(keyLabel(mouseCode(4))).toBe('M5');
    expect(bindLabel({ code: mouseCode(1), shift: true })).toBe('⇧MMB');
  });
});
