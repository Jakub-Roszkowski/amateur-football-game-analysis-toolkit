<script lang="ts">
  import type { Team } from '../../lib/types';
  import { session } from '../../lib/state/session.svelte';
  import { bindLabel } from '../../lib/input/keymap';
  import { t } from '../../lib/i18n/translations';

  interface Props {
    team: Team;
    /** Attack direction in the current period, as drawn on the pitch. */
    attack?: 'ltr' | 'rtl' | null;
    /** Players eligible for tagging right now; null/omitted = unrestricted. */
    activeIds?: Set<string> | null;
  }

  let { team, attack = null, activeIds = null }: Props = $props();

  function isPrimary(id: string): boolean {
    return session.draft.playerId === id && session.draft.teamId === team.id;
  }

  function isSecond(id: string): boolean {
    return session.draft.secondPlayerId === id;
  }

  function isBenched(id: string): boolean {
    return !!activeIds && !activeIds.has(id);
  }

  function onPlayerClick(id: string) {
    if (isBenched(id)) {
      session.toast(
        team.anonymous ? t('record.toast.anonShared') : t('record.toast.benchedPlayer'),
      );
      return;
    }
    session.dispatch({ kind: 'player', teamId: team.id, playerId: id });
  }
</script>

<div class="squad" style="--team: {team.color}">
  <h3>
    {team.name}
    {#if attack}
      <span class="dir" title={t('record.squadPanel.attackingTitle', { dir: attack === 'ltr' ? t('record.squadPanel.right') : t('record.squadPanel.left') })}>
        {attack === 'ltr' ? '→' : '←'}
      </span>
    {/if}
    {#if !team.anonymous}
      <button class="sub-btn" title={t('record.squadPanel.subsTitle')} onclick={() => (session.squadChangeTeamId = team.id)}>
        ⇄
      </button>
    {/if}
  </h3>
  <div class="players">
    {#each team.players as p (p.id)}
      <button
        class="player"
        class:primary={isPrimary(p.id)}
        class:second={isSecond(p.id)}
        class:bench={isBenched(p.id)}
        onclick={() => onPlayerClick(p.id)}
      >
        <kbd>{bindLabel(p.bind)}</kbd>
        <span class="pname">
          {#if p.number != null}<span class="num">{p.number}</span>{/if}
          {p.name || t('common.unnamed')}
        </span>
        {#if p.position}<span class="pos">{p.position}</span>{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .squad {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border: 1px solid var(--border);
    border-top: 3px solid var(--team);
    border-radius: 8px;
    background: var(--bg-panel);
    padding: 8px;
  }

  h3 {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--team);
    margin-bottom: 6px;
    font-size: 14px;
  }

  .dir {
    color: var(--text-dim);
    font-weight: 400;
  }

  .sub-btn {
    margin-left: auto;
    padding: 1px 7px;
    font-size: 12px;
    line-height: 1.4;
  }

  .players {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .player {
    display: flex;
    align-items: center;
    gap: 7px;
    text-align: left;
    padding: 4px 7px;
    background: transparent;
    border-color: transparent;
    width: 100%;
  }

  .player:hover {
    border-color: var(--team);
  }

  .player.primary {
    background: var(--team);
    color: #0b1420;
    font-weight: 600;
  }

  .player.primary kbd {
    color: var(--text);
  }

  .player.second {
    outline: 1.5px dashed var(--team);
  }

  .player.bench {
    opacity: 0.4;
  }

  .player.bench:hover {
    border-color: transparent;
  }

  .pname {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .num {
    opacity: 0.7;
    margin-right: 3px;
  }

  .pos {
    flex: none;
    opacity: 0.6;
    font-size: 11px;
    font-weight: 600;
  }
</style>
