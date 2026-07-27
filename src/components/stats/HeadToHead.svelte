<script lang="ts">
  import type { Player, Team } from '../../lib/types';
  import type { PlayerStats } from '../../lib/stats/aggregate';
  import {
    OUTFIELD_METRICS,
    GK_METRICS,
    normalizedPct,
    radarPolygon,
    radarAxisPoints,
    metricLabel,
  } from '../../lib/stats/headToHead';
  import { t } from '../../lib/i18n/translations';

  interface Props {
    teams: [Team, Team];
    perPlayer: Map<string, PlayerStats>;
  }
  const { teams, perPlayer }: Props = $props();

  const P1_COLOR = '#1f77b4';
  const P2_COLOR = '#ff7f0e';

  let player1Id = $state('');
  let player2Id = $state('');
  let gkMode = $state(false);

  function playerLabel(p: Player): string {
    return (p.number != null ? `${p.number} ` : '') + (p.name || t('common.unnamed'));
  }

  const pool = $derived(
    teams
      .flatMap((tm) => tm.players)
      .map((p) => perPlayer.get(p.id))
      .filter((s): s is PlayerStats => !!s),
  );

  const p1 = $derived(teams.flatMap((tm) => tm.players).find((p) => p.id === player1Id));
  const p2 = $derived(teams.flatMap((tm) => tm.players).find((p) => p.id === player2Id));
  const s1 = $derived(p1 ? perPlayer.get(p1.id) : undefined);
  const s2 = $derived(p2 ? perPlayer.get(p2.id) : undefined);

  // Suggest GK mode when both newly-picked players are goalkeepers; still a
  // manual, overridable toggle — this only fires again on a new selection.
  $effect(() => {
    if (p1 && p2) gkMode = p1.position === 'GK' && p2.position === 'GK';
  });

  const metrics = $derived(gkMode ? GK_METRICS : OUTFIELD_METRICS);

  const CX = 170;
  const CY = 170;
  const RADIUS = 120;
  const RINGS = [20, 40, 60, 80, 100];

  const axisPoints = $derived(radarAxisPoints(metrics.length, CX, CY, RADIUS));
  const labelPoints = $derived(radarAxisPoints(metrics.length, CX, CY, RADIUS + 26));
  const poly1 = $derived(
    s1 ? radarPolygon(metrics.map((m) => normalizedPct(s1, pool, m)), CX, CY, RADIUS) : [],
  );
  const poly2 = $derived(
    s2 ? radarPolygon(metrics.map((m) => normalizedPct(s2, pool, m)), CX, CY, RADIUS) : [],
  );

  function pointsAttr(pts: { x: number; y: number }[]): string {
    return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }

  function fmt(v: number): string {
    return Number.isInteger(v) ? String(v) : v.toFixed(2);
  }
</script>

<div class="h2h">
  <div class="row controls">
    <select bind:value={player1Id}>
      <option value="">{t('stats.headToHead.player1')}</option>
      {#each teams as team (team.id)}
        <optgroup label={team.name}>
          {#each team.players.filter((p) => p.id !== player2Id) as p (p.id)}
            <option value={p.id}>{playerLabel(p)}</option>
          {/each}
        </optgroup>
      {/each}
    </select>
    <span class="dim">{t('stats.headToHead.vs')}</span>
    <select bind:value={player2Id}>
      <option value="">{t('stats.headToHead.player2')}</option>
      {#each teams as team (team.id)}
        <optgroup label={team.name}>
          {#each team.players.filter((p) => p.id !== player1Id) as p (p.id)}
            <option value={p.id}>{playerLabel(p)}</option>
          {/each}
        </optgroup>
      {/each}
    </select>
    <label class="row gk-toggle">
      <input type="checkbox" bind:checked={gkMode} />
      {t('stats.headToHead.gkComparison')}
    </label>
  </div>

  {#if !p1 || !p2 || !s1 || !s2}
    <p class="dim">{t('stats.headToHead.selectPrompt')}</p>
  {:else}
    <div class="compare">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th><span class="swatch" style="background: {P1_COLOR}"></span>{playerLabel(p1)}</th>
              <th>{t('stats.headToHead.metricCol')}</th>
              <th><span class="swatch" style="background: {P2_COLOR}"></span>{playerLabel(p2)}</th>
            </tr>
          </thead>
          <tbody>
            {#each metrics as m (m.key)}
              {@const v1 = m.value(s1)}
              {@const v2 = m.value(s2)}
              <tr>
                <td class={v1 > v2 ? 'good' : v1 < v2 ? 'bad' : ''}>{fmt(v1)}</td>
                <td class="dim">{metricLabel(m)}</td>
                <td class={v2 > v1 ? 'good' : v2 < v1 ? 'bad' : ''}>{fmt(v2)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <svg viewBox="0 0 {CX * 2} {CY * 2}" class="radar" role="img" aria-label={t('stats.headToHead.radarAriaLabel')}>
        {#each RINGS as ring (ring)}
          <polygon
            points={pointsAttr(radarAxisPoints(metrics.length, CX, CY, (ring / 100) * RADIUS))}
            class="ring"
          />
        {/each}
        {#each axisPoints as ap, i (i)}
          <line x1={CX} y1={CY} x2={ap.x} y2={ap.y} class="spoke" />
        {/each}
        {#each metrics as m, i (m.key)}
          {@const lp = labelPoints[i]}
          <text x={lp.x} y={lp.y} text-anchor="middle" dominant-baseline="middle" class="axis-label">
            {metricLabel(m)}
          </text>
        {/each}
        <polygon points={pointsAttr(poly1)} fill={P1_COLOR} fill-opacity="0.25" stroke={P1_COLOR} stroke-width="2" />
        <polygon points={pointsAttr(poly2)} fill={P2_COLOR} fill-opacity="0.25" stroke={P2_COLOR} stroke-width="2" />
      </svg>
    </div>
  {/if}
</div>

<style>
  .h2h {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .controls {
    flex-wrap: wrap;
  }

  .gk-toggle {
    margin-left: 8px;
  }

  .gk-toggle input {
    margin-right: 4px;
  }

  .compare {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    align-items: start;
  }

  .swatch {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 2px;
    margin-right: 6px;
  }

  th {
    text-align: center;
  }

  td {
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  td.good {
    color: var(--good);
    font-weight: 700;
  }

  td.bad {
    color: var(--bad);
  }

  .radar {
    width: 100%;
    max-width: 420px;
    justify-self: center;
  }

  .ring {
    fill: none;
    stroke: var(--border);
  }

  .spoke {
    stroke: var(--border);
  }

  .axis-label {
    fill: var(--text-dim);
    font-size: 9px;
  }

  @media (max-width: 800px) {
    .compare {
      grid-template-columns: 1fr;
    }
  }
</style>
