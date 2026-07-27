<script lang="ts">
  import type { SquadChange, TeamId } from '../../lib/types';
  import { session } from '../../lib/state/session.svelte';
  import { videoCtl } from '../../lib/state/videoctl.svelte';
  import { computeLineup } from '../../lib/recorder/lineup';
  import { matchClock, squadChangeClock, formatClock, parseClock } from '../../lib/video/playlist';
  import { t } from '../../lib/i18n/translations';

  interface Props {
    teamId: TeamId;
    onclose: () => void;
  }
  const { teamId, onclose }: Props = $props();

  const project = $derived(session.project!);
  const team = $derived(project.teams.find((tm) => tm.id === teamId)!);

  const clock = $derived(
    session.currentVideoId
      ? matchClock(project.videos, session.currentVideoId, videoCtl.currentTime)
      : 0,
  );
  const lineup = $derived(computeLineup(team, project.squadChanges, project.videos, clock));

  const onPitch = $derived(team.players.filter((p) => lineup.get(p.id)?.onPitch));
  const bench = $derived(team.players.filter((p) => !lineup.get(p.id)?.onPitch));

  let mode = $state<'substitution' | 'positionSwap'>('substitution');
  let subOutId = $state('');
  let subInId = $state('');
  let swapAId = $state('');
  let swapBId = $state('');
  let overrideInput = $state('');

  function playerLabel(id: string): string {
    const p = team.players.find((pp) => pp.id === id);
    if (!p) return t('record.squadChanges.unknownPlayer');
    return (p.number != null ? `${p.number} ` : '') + (p.name || t('common.unnamed'));
  }

  function record() {
    if (!session.currentVideoId) {
      session.toast(t('record.toast.loadVideoFirst'));
      return;
    }
    let override: number | undefined;
    if (overrideInput.trim()) {
      const parsed = parseClock(overrideInput);
      if (parsed === null) {
        session.toast(t('record.squadChanges.badOverride'));
        return;
      }
      override = parsed;
    }
    const base = {
      id: crypto.randomUUID(),
      teamId,
      videoId: session.currentVideoId,
      videoTime: videoCtl.preciseTime(),
      ...(override !== undefined ? { matchClockOverride: override } : {}),
    };
    let change: SquadChange;
    if (mode === 'substitution') {
      if (!subOutId || !subInId) {
        session.toast(t('record.toast.pickSubs'));
        return;
      }
      change = { ...base, type: 'substitution', playerOutId: subOutId, playerInId: subInId };
      subOutId = '';
      subInId = '';
    } else {
      if (!swapAId || !swapBId) {
        session.toast(t('record.toast.pickSwap'));
        return;
      }
      change = { ...base, type: 'positionSwap', playerAId: swapAId, playerBId: swapBId };
      swapAId = '';
      swapBId = '';
    }
    project.squadChanges.push(change);
    overrideInput = '';
    session.saveProjectMeta();
  }

  function removeChange(id: string) {
    project.squadChanges = project.squadChanges.filter((c) => c.id !== id);
    session.saveProjectMeta();
  }

  const log = $derived(
    project.squadChanges
      .filter((c) => c.teamId === teamId)
      .map((c) => ({ c, clock: squadChangeClock(project.videos, c) }))
      .sort((a, b) => a.clock - b.clock),
  );
</script>

<div class="modal-backdrop" onclick={onclose} role="presentation">
  <div class="modal" onclick={(e) => e.stopPropagation()} role="presentation">
    <h2>{t('record.squadChanges.heading', { team: team.name })}</h2>
    <p class="dim">
      {t('record.squadChanges.scrubHint', { clock: formatClock(clock) })}
    </p>

    {#if team.startingXI.length === 0}
      <p class="dim">{t('record.squadChanges.setStartingXIFirst')}</p>
    {:else}
      <div class="row modes">
        <button class="seg" class:on={mode === 'substitution'} onclick={() => (mode = 'substitution')}>
          {t('record.squadChanges.substitution')}
        </button>
        <button class="seg" class:on={mode === 'positionSwap'} onclick={() => (mode = 'positionSwap')}>
          {t('record.squadChanges.positionSwap')}
        </button>
      </div>

      {#if mode === 'substitution'}
        <div class="grid">
          <label for="sc-out">{t('record.squadChanges.comingOff')}</label>
          <select id="sc-out" bind:value={subOutId}>
            <option value="">{t('record.squadChanges.onPitchPlaceholder')}</option>
            {#each onPitch as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>

          <label for="sc-in">{t('record.squadChanges.comingOn')}</label>
          <select id="sc-in" bind:value={subInId}>
            <option value="">{t('record.squadChanges.benchPlaceholder')}</option>
            {#each bench as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>
        </div>
        {#if bench.length === 0}
          <p class="dim">{t('record.squadChanges.noBench')}</p>
        {/if}
      {:else}
        <div class="grid">
          <label for="sc-a">{t('record.squadChanges.playerA')}</label>
          <select id="sc-a" bind:value={swapAId}>
            <option value="">{t('record.squadChanges.onPitchPlaceholder')}</option>
            {#each onPitch.filter((p) => p.id !== swapBId) as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>

          <label for="sc-b">{t('record.squadChanges.playerB')}</label>
          <select id="sc-b" bind:value={swapBId}>
            <option value="">{t('record.squadChanges.onPitchPlaceholder')}</option>
            {#each onPitch.filter((p) => p.id !== swapAId) as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>
        </div>
      {/if}

      <div class="row" style="margin-top: 10px">
        <label for="sc-override" class="dim">{t('record.squadChanges.overrideLabel')}</label>
        <input
          id="sc-override"
          type="text"
          bind:value={overrideInput}
          placeholder={formatClock(clock)}
          style="width: 80px"
        />
      </div>
      <p class="dim" style="font-size: 0.85em; margin: 4px 0 0">{t('record.squadChanges.overrideHint')}</p>

      <button class="primary" onclick={record} style="margin-top: 10px">
        {overrideInput.trim()
          ? t('record.squadChanges.recordAt', { clock: overrideInput.trim() })
          : t('record.squadChanges.recordAt', { clock: formatClock(clock) })}
      </button>

      <h3 style="margin-top: 18px">{t('record.squadChanges.history')}</h3>
      {#if log.length === 0}
        <p class="dim">{t('record.squadChanges.noneRecorded')}</p>
      {:else}
        <ul class="log">
          {#each log as { c, clock: rowClock } (c.id)}
            <li>
              <kbd title={c.matchClockOverride !== undefined ? t('record.squadChanges.overrideBadgeTitle') : ''}>
                {formatClock(rowClock)}{c.matchClockOverride !== undefined ? ' ✎' : ''}
              </kbd>
              {#if c.type === 'substitution'}
                {t('record.squadChanges.subLog', { out: playerLabel(c.playerOutId!), in: playerLabel(c.playerInId!) })}
              {:else}
                {t('record.squadChanges.swapLog', { a: playerLabel(c.playerAId!), b: playerLabel(c.playerBId!) })}
              {/if}
              <button class="danger" onclick={() => removeChange(c.id)}>✕</button>
            </li>
          {/each}
        </ul>
      {/if}
    {/if}

    <div class="row buttons">
      <div class="grow"></div>
      <button onclick={onclose}>{t('common.close')}</button>
    </div>
  </div>
</div>

<style>
  .modal {
    min-width: 380px;
  }

  .modes {
    margin-bottom: 12px;
  }

  .seg {
    padding: 4px 12px;
  }

  .seg.on {
    background: var(--accent);
    border-color: var(--accent);
    color: #0b1420;
    font-weight: 600;
  }

  .grid {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 12px;
    align-items: center;
  }

  .log {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .log li {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .log button {
    margin-left: auto;
  }

  .grow {
    flex: 1;
  }

  .buttons {
    margin-top: 16px;
  }
</style>
