<script lang="ts">
  import type { MatchEvent, Team } from '../../lib/types';
  import { session } from '../../lib/state/session.svelte';
  import { aggregate, pct, type PlayerStats } from '../../lib/stats/aggregate';
  import { normalizeEvent } from '../../lib/stats/normalize';
  import {
    playersTable,
    teamsTable,
    eventsTable,
    squadChangesTable,
    possessionTable,
  } from '../../lib/export/tables';
  import { ACTION_ORDER, actionLabel } from '../../lib/recorder/action-defs';
  import { possessionSummary } from '../../lib/recorder/possession';
  import { formatClock } from '../../lib/video/playlist';
  import { IFAB } from '../../lib/geometry/pitch';
  import { eventDetails } from '../../lib/describe';
  import type { ActionType, Point } from '../../lib/types';
  import { downloadCsv } from '../../lib/export/csv';
  import { downloadXlsx } from '../../lib/export/xlsx';
  import { downloadProjectJson } from '../../lib/export/json';
  import PitchView from '../record/PitchView.svelte';
  import HeadToHead from './HeadToHead.svelte';
  import { t } from '../../lib/i18n/translations';

  const project = $derived(session.project!);
  const agg = $derived(
    aggregate(session.events, project.teams, {
      videos: project.videos,
      pitch: project.pitch,
    }),
  );
  const possession = $derived(possessionSummary(project.possessionChanges, project.videos));

  let mapType = $state<'shot' | 'pass'>('shot');

  // --- per-player map ---
  let mapPlayer = $state('');
  let playerMapType = $state<'' | ActionType>('');

  const playerMapEvents = $derived(
    !mapPlayer
      ? []
      : session.events
          .filter(
            (e) => e.playerId === mapPlayer && (!playerMapType || e.type === playerMapType),
          )
          .map((e) => {
            const n = normalizeEvent(e, project);
            if (!n) return e;
            return { ...e, start: n.start, end: e.type === 'shot' ? shotLanding(e) : n.end };
          }),
  );

  function playerLabel(p: { name: string; number: number | null }): string {
    return (p.number != null ? `${p.number} ` : '') + (p.name || t('common.unnamed'));
  }

  /**
   * Where a shot landed, projected onto the (normalized, attacking →) goal
   * line — only for shots placed in the goal mouth or its margin.
   */
  function shotLanding(e: MatchEvent): Point | undefined {
    const target = e.shotTarget;
    if (e.type !== 'shot' || !target || !('gx' in target)) return undefined;
    const gx = Math.min(IFAB.GOAL_WIDTH + 2, Math.max(-2, target.gx));
    return {
      x: project.pitch.length,
      y: project.pitch.width / 2 - IFAB.GOAL_WIDTH / 2 + gx,
    };
  }

  function mapEvents(team: Team): MatchEvent[] {
    return session.events
      .filter((e) => e.teamId === team.id && e.type === mapType)
      .map((e) => {
        const n = normalizeEvent(e, project);
        if (!n) return e;
        return { ...e, start: n.start, end: mapType === 'pass' ? n.end : shotLanding(e) };
      });
  }

  function rows(team: Team): { name: string; position: string; s: PlayerStats }[] {
    return team.players.map((p) => ({
      name: (p.number != null ? `${p.number} ` : '') + (p.name || t('common.unnamed')),
      position: p.position ?? '',
      s: agg.perPlayer.get(p.id)!,
    }));
  }

  async function exportXlsx() {
    const sheets = [
      teamsTable(project, session.events),
      playersTable(project, session.events),
      eventsTable(project, session.events),
      squadChangesTable(project),
      possessionTable(project),
    ];
    await downloadXlsx(sheets, project.name);
  }
</script>

<div class="stats">
  <header class="row">
    <button onclick={() => (session.view = 'record')}>{t('stats.backToRecording')}</button>
    <h1>
      {project.teams[0].name} {agg.perTeam.home.shots.goals} : {agg.perTeam.away.shots.goals}
      {project.teams[1].name}
    </h1>
    <div class="grow"></div>
    <span class="dim">{t('stats.exportLabel')}</span>
    <button onclick={() => downloadCsv(playersTable(project, session.events), project.name)}>
      {t('stats.export.playersCsv')}
    </button>
    <button onclick={() => downloadCsv(teamsTable(project, session.events), project.name)}>
      {t('stats.export.teamsCsv')}
    </button>
    <button onclick={() => downloadCsv(eventsTable(project, session.events), project.name)}>
      {t('stats.export.eventsCsv')}
    </button>
    <button onclick={() => downloadCsv(squadChangesTable(project), project.name)}>
      {t('stats.export.squadChangesCsv')}
    </button>
    <button onclick={() => downloadCsv(possessionTable(project), project.name)}>
      {t('stats.export.possessionCsv')}
    </button>
    <button onclick={exportXlsx}>{t('stats.export.excel')}</button>
    <button onclick={() => downloadProjectJson(project, session.events)}>{t('stats.export.json')}</button>
  </header>

  <section>
    <h2>{t('stats.possession.heading')}</h2>
    {#if possession.effectivePlaytime === 0}
      <p class="dim">{t('stats.possession.none')}</p>
    {:else}
      <div class="poss-bar">
        <div
          class="poss-seg"
          style="width: {possession.pct.home}%; background: {project.teams[0].color}"
        ></div>
        <div
          class="poss-seg"
          style="width: {possession.pct.away}%; background: {project.teams[1].color}"
        ></div>
      </div>
      <div class="row poss-legend">
        <span style="color: {project.teams[0].color}">
          {project.teams[0].name} {Math.round(possession.pct.home)}%
        </span>
        <span style="color: {project.teams[1].color}">
          {project.teams[1].name} {Math.round(possession.pct.away)}%
        </span>
        <div class="grow"></div>
        <span class="dim">{t('stats.possession.effectivePlaytime', { t: formatClock(possession.effectivePlaytime) })}</span>
        <span class="dim">{t('stats.possession.outOfPlay', { t: formatClock(possession.seconds.out) })}</span>
      </div>
    {/if}
  </section>

  {#each project.teams as team (team.id)}
    {@const total = agg.perTeam[team.id]}
    <section>
      <h2 style="color: {team.color}">{team.name}</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t('stats.table.player')}</th>
              <th>{t('stats.table.pos')}</th>
              <th title={t('stats.table.passesTitle')}>{t('stats.table.passes')}</th>
              <th>{t('stats.table.passPct')}</th>
              <th title={t('stats.table.keyTitle')}>{t('stats.table.key')}</th>
              <th title={t('stats.table.progTitle')}>{t('stats.table.prog')}</th>
              <th title={t('stats.table.longTitle')}>{t('stats.table.long')}</th>
              <th title={t('stats.table.xtTitle')}>{t('stats.table.xt')}</th>
              <th>{t('stats.table.goals')}</th>
              <th title={t('stats.table.onTgtTitle')}>{t('stats.table.onTgt')}</th>
              <th title={t('stats.table.shotsTitle')}>{t('stats.table.shots')}</th>
              <th title={t('stats.table.xgTitle')}>{t('stats.table.xg')}</th>
              <th title={t('stats.table.grdDuelsTitle')}>{t('stats.table.grdDuels')}</th>
              <th title={t('stats.table.dribblesTitle')}>{t('stats.table.dribbles')}</th>
              <th title={t('stats.table.tacklesTitle')}>{t('stats.table.tackles')}</th>
              <th title={t('stats.table.aerialsTitle')}>{t('stats.table.aerials')}</th>
              <th title={t('stats.table.pressTitle')}>{t('stats.table.press')}</th>
              <th>{t('stats.table.int')}</th>
              <th>{t('stats.table.clr')}</th>
              <th>{t('stats.table.saves')}</th>
              <th>{t('stats.table.blk')}</th>
              <th title={t('stats.table.trnTitle')}>{t('stats.table.trn')}</th>
              <th title={t('stats.table.mistTitle')}>{t('stats.table.mist')}</th>
              <th>{t('stats.table.fouls')}</th>
              <th>{t('stats.table.fouled')}</th>
              <th>{t('stats.table.offs')}</th>
            </tr>
          </thead>
          <tbody>
            {#each rows(team) as r (r.s.playerId)}
              <tr>
                <td>{r.name}</td>
                <td>{r.position}</td>
                <td>{r.s.passes.won}/{r.s.passes.att}</td>
                <td>{pct(r.s.passes)}</td>
                <td>{r.s.keyPasses}</td>
                <td>{r.s.progressivePasses.won}/{r.s.progressivePasses.att}</td>
                <td>{r.s.longBalls.won}/{r.s.longBalls.att}</td>
                <td>{r.s.xt.toFixed(2)}</td>
                <td>{r.s.shots.goals}</td>
                <td>{r.s.shots.onTarget}</td>
                <td>{r.s.shots.total}</td>
                <td>{r.s.xg.toFixed(2)}</td>
                <td>{r.s.groundDuels.won}/{r.s.groundDuels.att}</td>
                <td>{r.s.dribbles.won}/{r.s.dribbles.att}</td>
                <td>{r.s.tackles.won}/{r.s.tackles.att}</td>
                <td>{r.s.aerials.won}/{r.s.aerials.att}</td>
                <td>{r.s.pressingTraps.won}/{r.s.pressingTraps.att}</td>
                <td>{r.s.interceptions}</td>
                <td>{r.s.clearances}</td>
                <td>{r.s.saves}</td>
                <td>{r.s.blocks}</td>
                <td>{r.s.turnovers}</td>
                <td>{r.s.mistakes}</td>
                <td>{r.s.foulsCommitted}</td>
                <td>{r.s.foulsSuffered}</td>
                <td>{r.s.offsides}</td>
              </tr>
            {/each}
            <tr class="total">
              <td>{t('stats.table.teamTotal')}</td>
              <td></td>
              <td>{total.passes.won}/{total.passes.att}</td>
              <td>{pct(total.passes)}</td>
              <td>{total.keyPasses}</td>
              <td>{total.progressivePasses.won}/{total.progressivePasses.att}</td>
              <td>{total.longBalls.won}/{total.longBalls.att}</td>
              <td>{total.xt.toFixed(2)}</td>
              <td>{total.shots.goals}</td>
              <td>{total.shots.onTarget}</td>
              <td>{total.shots.total}</td>
              <td>{total.xg.toFixed(2)}</td>
              <td>{total.groundDuels.won}/{total.groundDuels.att}</td>
              <td>{total.dribbles.won}/{total.dribbles.att}</td>
              <td>{total.tackles.won}/{total.tackles.att}</td>
              <td>{total.aerials.won}/{total.aerials.att}</td>
              <td>{total.pressingTraps.won}/{total.pressingTraps.att}</td>
              <td>{total.interceptions}</td>
              <td>{total.clearances}</td>
              <td>{total.saves}</td>
              <td>{total.blocks}</td>
              <td>{total.turnovers}</td>
              <td>{total.mistakes}</td>
              <td>{total.foulsCommitted}</td>
              <td>{total.foulsSuffered}</td>
              <td>{total.offsides}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  {/each}

  <section>
    <h2>{t('stats.headToHeadHeading')}</h2>
    <HeadToHead teams={project.teams} perPlayer={agg.perPlayer} />
  </section>

  <section>
    <div class="row">
      <h2 style="margin: 0">{t('stats.maps.heading')}</h2>
      <select bind:value={mapType}>
        <option value="shot">{t('stats.maps.shots')}</option>
        <option value="pass">{t('stats.maps.passes')}</option>
      </select>
      <span class="dim">{t('stats.maps.normalizedHint')}</span>
    </div>
    <div class="maps">
      {#each project.teams as team (team.id)}
        <div class="map">
          <h3 style="color: {team.color}">{team.name}</h3>
          <PitchView
            length={project.pitch.length}
            width={project.pitch.width}
            events={mapEvents(team)}
            teams={project.teams}
            details={(e) => eventDetails(e, project)}
          />
        </div>
      {/each}
    </div>
  </section>

  <section>
    <div class="row">
      <h2 style="margin: 0">{t('stats.playerMap.heading')}</h2>
      <select bind:value={mapPlayer}>
        <option value="">{t('stats.playerMap.choosePlaceholder')}</option>
        {#each project.teams as team (team.id)}
          <optgroup label={team.name}>
            {#each team.players as p (p.id)}
              <option value={p.id}>{playerLabel(p)}</option>
            {/each}
          </optgroup>
        {/each}
      </select>
      <select bind:value={playerMapType}>
        <option value="">{t('stats.playerMap.allActions')}</option>
        {#each ACTION_ORDER as action (action)}
          <option value={action}>{actionLabel(action)}</option>
        {/each}
      </select>
      <span class="dim">
        {mapPlayer ? t('stats.playerMap.eventsNormalized', { count: playerMapEvents.length }) : ''}
      </span>
    </div>
    {#if mapPlayer}
      <div class="player-map">
        <PitchView
          length={project.pitch.length}
          width={project.pitch.width}
          events={playerMapEvents}
          teams={project.teams}
          details={(e) => eventDetails(e, project)}
        />
      </div>
    {/if}
  </section>
</div>

<style>
  .stats {
    height: 100%;
    overflow: auto;
    padding: 16px 20px 60px;
  }

  header {
    flex-wrap: wrap;
    margin-bottom: 14px;
  }

  h1 {
    font-size: 18px;
    margin: 0 0 0 8px;
  }

  .grow {
    flex: 1;
  }

  section {
    background: var(--bg-panel);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 14px;
  }

  .table-wrap {
    overflow-x: auto;
  }

  .poss-bar {
    display: flex;
    height: 16px;
    border-radius: 8px;
    overflow: hidden;
    background: var(--bg-raised);
  }

  .poss-seg {
    opacity: 0.9;
  }

  .poss-legend {
    margin-top: 8px;
    font-weight: 600;
    gap: 14px;
  }

  /* Zebra striping for readability. */
  tbody tr:nth-child(odd):not(.total) {
    background: var(--bg-raised);
  }

  tr.total td {
    font-weight: 700;
    border-top: 2px solid var(--border);
  }

  .maps {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-top: 10px;
  }

  .map h3 {
    margin-bottom: 6px;
  }

  .player-map {
    max-width: 720px;
    margin-top: 10px;
  }
</style>
