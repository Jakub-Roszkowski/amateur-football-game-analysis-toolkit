<script lang="ts">
  import type { SquadChange, TeamId } from '../../lib/types';
  import { session } from '../../lib/state/session.svelte';
  import { videoCtl } from '../../lib/state/videoctl.svelte';
  import { computeLineup } from '../../lib/recorder/lineup';
  import { matchClock, formatClock } from '../../lib/video/playlist';

  interface Props {
    teamId: TeamId;
    onclose: () => void;
  }
  const { teamId, onclose }: Props = $props();

  const project = $derived(session.project!);
  const team = $derived(project.teams.find((t) => t.id === teamId)!);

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

  function playerLabel(id: string): string {
    const p = team.players.find((pp) => pp.id === id);
    if (!p) return '(unknown)';
    return (p.number != null ? `${p.number} ` : '') + (p.name || '(unnamed)');
  }

  function record() {
    if (!session.currentVideoId) {
      session.toast('Load a video first');
      return;
    }
    const base = {
      id: crypto.randomUUID(),
      teamId,
      videoId: session.currentVideoId,
      videoTime: videoCtl.preciseTime(),
    };
    let change: SquadChange;
    if (mode === 'substitution') {
      if (!subOutId || !subInId) {
        session.toast('Pick who comes off and who comes on');
        return;
      }
      change = { ...base, type: 'substitution', playerOutId: subOutId, playerInId: subInId };
      subOutId = '';
      subInId = '';
    } else {
      if (!swapAId || !swapBId) {
        session.toast('Pick the two players swapping positions');
        return;
      }
      change = { ...base, type: 'positionSwap', playerAId: swapAId, playerBId: swapBId };
      swapAId = '';
      swapBId = '';
    }
    project.squadChanges.push(change);
    session.saveProjectMeta();
  }

  function removeChange(id: string) {
    project.squadChanges = project.squadChanges.filter((c) => c.id !== id);
    session.saveProjectMeta();
  }

  const log = $derived(
    project.squadChanges
      .filter((c) => c.teamId === teamId)
      .map((c) => ({ c, clock: matchClock(project.videos, c.videoId, c.videoTime) }))
      .sort((a, b) => a.clock - b.clock),
  );
</script>

<div class="modal-backdrop" onclick={onclose} role="presentation">
  <div class="modal" onclick={(e) => e.stopPropagation()} role="presentation">
    <h2>Squad changes — {team.name}</h2>
    <p class="dim">
      Scrub the video to the moment it happened, then record it — the current match
      time ({formatClock(clock)}) is captured automatically.
    </p>

    {#if team.startingXI.length === 0}
      <p class="dim">Set this team's starting XI in Project settings first.</p>
    {:else}
      <div class="row modes">
        <button class="seg" class:on={mode === 'substitution'} onclick={() => (mode = 'substitution')}>
          Substitution
        </button>
        <button class="seg" class:on={mode === 'positionSwap'} onclick={() => (mode = 'positionSwap')}>
          Position swap
        </button>
      </div>

      {#if mode === 'substitution'}
        <div class="grid">
          <label for="sc-out">Coming off</label>
          <select id="sc-out" bind:value={subOutId}>
            <option value="">-- On-pitch player --</option>
            {#each onPitch as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>

          <label for="sc-in">Coming on</label>
          <select id="sc-in" bind:value={subInId}>
            <option value="">-- Bench player --</option>
            {#each bench as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>
        </div>
        {#if bench.length === 0}
          <p class="dim">No bench players to bring on.</p>
        {/if}
      {:else}
        <div class="grid">
          <label for="sc-a">Player A</label>
          <select id="sc-a" bind:value={swapAId}>
            <option value="">-- On-pitch player --</option>
            {#each onPitch.filter((p) => p.id !== swapBId) as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>

          <label for="sc-b">Player B</label>
          <select id="sc-b" bind:value={swapBId}>
            <option value="">-- On-pitch player --</option>
            {#each onPitch.filter((p) => p.id !== swapAId) as p (p.id)}
              <option value={p.id}>{playerLabel(p.id)}</option>
            {/each}
          </select>
        </div>
      {/if}

      <button class="primary" onclick={record} style="margin-top: 10px">
        Record at {formatClock(clock)}
      </button>

      <h3 style="margin-top: 18px">History</h3>
      {#if log.length === 0}
        <p class="dim">No squad changes recorded yet.</p>
      {:else}
        <ul class="log">
          {#each log as { c, clock: t } (c.id)}
            <li>
              <kbd>{formatClock(t)}</kbd>
              {#if c.type === 'substitution'}
                Sub: {playerLabel(c.playerOutId!)} → {playerLabel(c.playerInId!)}
              {:else}
                Swap: {playerLabel(c.playerAId!)} ↔ {playerLabel(c.playerBId!)}
              {/if}
              <button class="danger" onclick={() => removeChange(c.id)}>✕</button>
            </li>
          {/each}
        </ul>
      {/if}
    {/if}

    <div class="row buttons">
      <div class="grow"></div>
      <button onclick={onclose}>Close</button>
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
