<script lang="ts">
  import { POSITIONS, type Team, type VideoRef } from '../../lib/types';
  import { session, probeDuration } from '../../lib/state/session.svelte';
  import { createPlayer, createVideoRef, createYouTubeVideoRef } from '../../lib/project';
  import { parseYouTubeId } from '../../lib/video/youtube';
  import { clampPitchLength, clampPitchWidth, IFAB } from '../../lib/geometry/pitch';
  import { findConflicts, bindKey, keyLabel } from '../../lib/input/keymap';
  import { ACTION_ORDER, actionLabel } from '../../lib/recorder/action-defs';
  import { formatVideoTime } from '../../lib/video/playlist';
  import * as db from '../../lib/db/db';
  import PitchView from '../record/PitchView.svelte';
  import BindButton from './BindButton.svelte';
  import { t } from '../../lib/i18n/translations';

  const project = $derived(session.project!);
  const conflicts = $derived(project ? findConflicts(project) : new Map<string, string[]>());
  const editing = session.setupReturn === 'record';

  let busy = $state(false);

  async function addVideos() {
    const picked = await window
      .showOpenFilePicker({
        multiple: true,
        types: [{ description: t('common.videoFileType'), accept: { 'video/*': ['.mp4', '.m4v', '.webm', '.mov'] } }],
      })
      .catch(() => null);
    if (!picked) return;
    busy = true;
    try {
      for (const handle of picked) {
        const file = await handle.getFile();
        const ref = createVideoRef(file.name, file.size, project.videos.length);
        const url = URL.createObjectURL(file);
        ref.duration = await probeDuration(url);
        URL.revokeObjectURL(url);
        project.videos.push(ref);
        await db.saveHandle(project.id, ref.id, handle);
      }
    } finally {
      busy = false;
    }
  }

  function addYouTube() {
    const input = window.prompt(t('setup.videos.promptUrl'));
    if (!input) return;
    const id = parseYouTubeId(input);
    if (!id) {
      session.toast(t('setup.videos.notYouTubeUrl'));
      return;
    }
    project.videos.push(createYouTubeVideoRef(id, project.videos.length));
  }

  function removeVideo(v: VideoRef) {
    project.videos = project.videos.filter((x) => x.id !== v.id);
    project.videos.forEach((x, i) => (x.order = i));
  }

  function moveVideo(v: VideoRef, delta: number) {
    const sorted = [...project.videos].sort((a, b) => a.order - b.order);
    const i = sorted.indexOf(v);
    const j = i + delta;
    if (j < 0 || j >= sorted.length) return;
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    sorted.forEach((x, idx) => (x.order = idx));
  }

  function addPlayer(team: Team) {
    const usedDefaults = team.players.length;
    team.players.push(createPlayer(team.id, usedDefaults));
  }

  function removePlayer(team: Team, id: string) {
    team.players = team.players.filter((p) => p.id !== id);
    team.startingXI = team.startingXI.filter((x) => x !== id);
  }

  function setAnonymous(team: Team, on: boolean) {
    team.anonymous = on;
    if (on && team.players.length === 0) team.players.push(createPlayer(team.id, 0));
  }

  function toggleStarter(team: Team, id: string) {
    if (team.startingXI.includes(id)) {
      team.startingXI = team.startingXI.filter((x) => x !== id);
    } else if (team.startingXI.length < 11) {
      team.startingXI = [...team.startingXI, id];
    }
  }

  const sortedVideos = $derived([...project.videos].sort((a, b) => a.order - b.order));

  function validate(): string | null {
    if (!project.name.trim()) return t('setup.validate.name');
    if (project.videos.length === 0) return t('setup.validate.video');
    for (const tm of project.teams) {
      if (tm.players.length === 0) return t('setup.validate.player', { team: tm.name });
    }
    if (conflicts.size > 0) return t('setup.validate.conflicts');
    return null;
  }

  async function finish() {
    const err = validate();
    if (err) {
      session.toast(err);
      return;
    }
    session.saveProjectMeta();
    if (editing) {
      // Videos added in settings don't have an object URL yet — resolve them now.
      for (const v of project.videos) {
        if (v.sourceType !== 'youtube' && !session.videoUrls[v.id]) {
          await session.resolveVideo(v.id);
        }
      }
      if (!session.currentVideoId && project.videos.length > 0) {
        session.currentVideoId = sortedVideos[0].id;
      }
      session.screen = 'record';
      return;
    }
    busy = true;
    const missing = await session.enterProject($state.snapshot(project));
    busy = false;
    if (missing.length > 0) session.toast(t('setup.validate.someVideosFailed'));
    session.screen = 'record';
  }

  async function discard() {
    if (editing) {
      session.screen = 'record';
      return;
    }
    if (window.confirm(t('setup.confirmDiscard'))) {
      await db.deleteProject(project.id);
      session.closeProject();
      session.screen = 'projects';
    }
  }
</script>

<div class="wrap">
  <header class="row">
    <h1>{editing ? t('setup.title.settings') : t('setup.title.new')}</h1>
    <div class="grow"></div>
    <button onclick={discard}>{editing ? t('setup.back') : t('setup.discard')}</button>
    <button class="primary" onclick={finish} disabled={busy}>
      {editing ? t('setup.saveReturn') : t('setup.startRecording')}
    </button>
  </header>

  <section>
    <h2>{t('setup.match.heading')}</h2>
    <div class="row">
      <label for="pname">{t('setup.match.projectName')}</label>
      <input id="pname" type="text" bind:value={project.name} style="width: 280px" />
    </div>
  </section>

  <section>
    <h2>{t('setup.pitch.heading')}</h2>
    <div class="pitch-setup">
      <div class="fields">
        <div class="row">
          <label for="plen">{t('setup.pitch.length')}</label>
          <input
            id="plen"
            type="number"
            min={IFAB.MIN_LENGTH}
            max={IFAB.MAX_LENGTH}
            bind:value={project.pitch.length}
            onchange={() => (project.pitch.length = clampPitchLength(project.pitch.length || 105))}
          />
        </div>
        <div class="row">
          <label for="pwid">{t('setup.pitch.width')}</label>
          <input
            id="pwid"
            type="number"
            min={IFAB.MIN_WIDTH}
            max={IFAB.MAX_WIDTH}
            bind:value={project.pitch.width}
            onchange={() => (project.pitch.width = clampPitchWidth(project.pitch.width || 68))}
          />
        </div>
        <p class="dim">{t('setup.pitch.note')}</p>
      </div>
      <div class="preview">
        <PitchView length={project.pitch.length || 105} width={project.pitch.width || 68} />
      </div>
    </div>
  </section>

  <section>
    <h2>{t('setup.videos.heading')}</h2>
    <div class="row">
      <button onclick={addVideos} disabled={busy}>{t('setup.videos.addFiles')}</button>
      <button onclick={addYouTube} disabled={busy}>{t('setup.videos.addYouTube')}</button>
      <span class="dim">{t('setup.videos.youtubeHint')}</span>
    </div>
    {#if sortedVideos.length > 0}
      <div class="table-scroll">
        <table style="margin-top: 10px">
          <thead>
            <tr>
              <th>{t('setup.videos.col.hash')}</th><th>{t('setup.videos.col.file')}</th>
              <th>{t('setup.videos.col.label')}</th><th>{t('setup.videos.col.gapBefore')}</th>
              <th>{t('setup.videos.col.kickoffAt')}</th><th>{t('setup.videos.col.duration')}</th>
              <th>{t('setup.videos.col.attacks', { team: project.teams[0].name })}</th><th></th>
            </tr>
          </thead>
          <tbody>
            {#each sortedVideos as v (v.id)}
              <tr>
                <td>
                  <button onclick={() => moveVideo(v, -1)} title={t('common.moveUp')}>↑</button>
                  <button onclick={() => moveVideo(v, 1)} title={t('common.moveDown')}>↓</button>
                </td>
                <td class="dim">
                  {#if v.sourceType === 'youtube'}<span title={t('setup.videos.youtubeBadge')}>▶</span>{/if}
                  {v.fileName}
                </td>
                <td><input type="text" bind:value={v.periodLabel} style="width: 90px" /></td>
                <td>
                  <input
                    type="number"
                    min="0"
                    style="width: 70px"
                    value={v.gapBeforeSeconds ?? 0}
                    oninput={(e) => (v.gapBeforeSeconds = Number(e.currentTarget.value) || 0)}
                    title={t('setup.videos.gapBeforeTitle')}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    style="width: 70px"
                    bind:value={v.kickoffOffset}
                    title={t('setup.videos.kickoffTitle')}
                  />
                </td>
                <td class="dim">{v.duration ? formatVideoTime(v.duration) : '?'}</td>
                <td>
                  <button onclick={() => (v.homeAttack = v.homeAttack === 'ltr' ? 'rtl' : 'ltr')}>
                    {v.homeAttack === 'ltr' ? t('setup.videos.attackRight') : t('setup.videos.attackLeft')}
                  </button>
                </td>
                <td><button class="danger" onclick={() => removeVideo(v)}>✕</button></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="dim" style="margin-top: 8px; font-size: 0.85em">{t('setup.videos.legend')}</p>
    {/if}
  </section>

  <section>
    <h2>{t('setup.squads.heading')}</h2>
    <p class="dim">
      {t('setup.squads.instructionsPrefix')}
      <kbd>1</kbd>–<kbd>0</kbd> <kbd>U</kbd> <kbd>I</kbd> <kbd>O</kbd> <kbd>P</kbd>
      <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> <kbd>N</kbd> <kbd>M</kbd>
      {t('setup.squads.instructionsSuffix')} <kbd>⇧ Shift</kbd>.
    </p>
    <div class="teams">
      {#each project.teams as team (team.id)}
        <div class="team" style="--team: {team.color}">
          <div class="row team-head">
            <input type="color" bind:value={team.color} title={t('setup.squads.teamColorTitle')} />
            <input type="text" bind:value={team.name} style="flex: 1; font-weight: 600" />
          </div>
          <label class="row anon-toggle">
            <input
              type="checkbox"
              checked={team.anonymous}
              onchange={(e) => setAnonymous(team, e.currentTarget.checked)}
            />
            {t('setup.squads.anonToggle')}
          </label>
          {#if team.anonymous}
            <p class="dim" style="margin: 6px 0">{t('setup.squads.anonExplain')}</p>
            {#if team.players[0]}
              <div class="row player">
                <BindButton
                  bind={team.players[0].bind}
                  conflict={conflicts.has(bindKey(team.players[0].bind))}
                  onchange={(b) => (team.players[0].bind = b)}
                />
                <input
                  type="text"
                  placeholder={t('setup.squads.labelOptional')}
                  bind:value={team.players[0].name}
                  style="flex: 1"
                />
              </div>
            {/if}
          {:else}
            {#each team.players as p (p.id)}
              <div class="row player">
                <BindButton
                  bind={p.bind}
                  conflict={conflicts.has(bindKey(p.bind))}
                  onchange={(b) => (p.bind = b)}
                />
                <input
                  type="number"
                  min="1"
                  max="99"
                  placeholder="№"
                  bind:value={p.number}
                  style="width: 3.4em"
                />
                <input
                  type="text"
                  placeholder={t('setup.squads.playerName')}
                  bind:value={p.name}
                  style="flex: 1"
                />
                <select bind:value={p.position} title={t('setup.squads.positionTitle')} style="width: 5em">
                  <option value={null}>—</option>
                  {#each POSITIONS as pos (pos)}
                    <option value={pos}>{pos}</option>
                  {/each}
                </select>
                <button class="danger" onclick={() => removePlayer(team, p.id)}>✕</button>
              </div>
            {/each}
            <button onclick={() => addPlayer(team)} style="margin-top: 6px">{t('setup.squads.addPlayer')}</button>
          {/if}
        </div>
      {/each}
    </div>
  </section>

  <section>
    <h2>{t('setup.xi.heading')}</h2>
    <p class="dim">{t('setup.xi.instructions')}</p>
    <div class="teams">
      {#each project.teams as team (team.id)}
        <div class="team" style="--team: {team.color}">
          <div class="row team-head">
            <b>{team.name}</b>
            <span class="grow"></span>
            {#if !team.anonymous}
              <span class="dim" class:ready={team.startingXI.length === 11}>
                {team.startingXI.length}/11
              </span>
            {/if}
          </div>
          {#if team.anonymous}
            <p class="dim">{t('setup.xi.noIndividual')}</p>
          {:else}
            <div class="chips">
              {#each team.players as p (p.id)}
                {@const on = team.startingXI.includes(p.id)}
                <button
                  class="chip"
                  class:on
                  disabled={!on && team.startingXI.length >= 11}
                  onclick={() => toggleStarter(team, p.id)}
                >
                  {p.number != null ? `${p.number} ` : ''}{p.name || t('common.unnamed')}
                  {#if p.position}<span class="dim">· {p.position}</span>{/if}
                </button>
              {/each}
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </section>

  <section>
    <h2>{t('setup.actions.heading')}</h2>
    <div class="actions-grid">
      {#each ACTION_ORDER as action (action)}
        <div class="row">
          <BindButton
            bind={{ code: project.actionBindings[action], shift: false }}
            allowShift={false}
            conflict={conflicts.has(project.actionBindings[action])}
            onchange={(b) => (project.actionBindings[action] = b.code)}
          />
          <span>{actionLabel(action)}</span>
        </div>
      {/each}
    </div>
    {#if conflicts.size > 0}
      <div class="conflicts">
        {#each [...conflicts] as [key, owners] (key)}
          <p>{t('setup.actions.boundTo', { key: keyLabel(key.replace('S+', '⇧')), owners: owners.join(', ') })}</p>
        {/each}
      </div>
    {/if}
  </section>

  <section>
    <h2>{t('setup.possession.heading')}</h2>
    <p class="dim">{t('setup.possession.instructions')}</p>
    <div class="actions-grid">
      <div class="row">
        <BindButton
          bind={{ code: project.possessionBindings.home, shift: false }}
          allowShift={false}
          conflict={conflicts.has(project.possessionBindings.home)}
          onchange={(b) => (project.possessionBindings.home = b.code)}
        />
        <span>{t('setup.possession.teamPossession', { team: project.teams[0].name })}</span>
      </div>
      <div class="row">
        <BindButton
          bind={{ code: project.possessionBindings.away, shift: false }}
          allowShift={false}
          conflict={conflicts.has(project.possessionBindings.away)}
          onchange={(b) => (project.possessionBindings.away = b.code)}
        />
        <span>{t('setup.possession.teamPossession', { team: project.teams[1].name })}</span>
      </div>
      <div class="row">
        <BindButton
          bind={{ code: project.possessionBindings.out, shift: false }}
          allowShift={false}
          conflict={conflicts.has(project.possessionBindings.out)}
          onchange={(b) => (project.possessionBindings.out = b.code)}
        />
        <span>{t('setup.possession.ballOut')}</span>
      </div>
    </div>
  </section>

  <section>
    <h2>{t('setup.playback.heading')}</h2>
    <p class="dim">{t('setup.playback.notKeyBindings')}</p>
    <div class="row">
      <label for="pb-arrow">
        <kbd>⇧</kbd>+<kbd>←</kbd>/<kbd>→</kbd> {t('setup.playback.jumpLabel')}
      </label>
      <input
        id="pb-arrow"
        type="number"
        min="0.1"
        step="0.1"
        bind:value={project.playbackSettings.arrowStepSeconds}
        style="width: 5em"
      />
      <span class="dim">
        {t('setup.playback.plainArrowPrefix')} <kbd>←</kbd>/<kbd>→</kbd>
        {t('setup.playback.plainArrowSuffix')}
      </span>
    </div>
    <p class="dim" style="margin-top: 10px">{t('setup.playback.wheelHint')}</p>
  </section>
</div>

<style>
  .wrap {
    max-width: 900px;
    margin: 0 auto;
    padding: 28px 24px 80px;
    height: 100%;
    overflow: auto;
  }

  header {
    margin-bottom: 20px;
  }

  .table-scroll {
    max-width: 100%;
    overflow-x: auto;
  }

  .grow {
    flex: 1;
  }

  section {
    background: var(--bg-panel);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 16px 18px;
    margin-bottom: 16px;
  }

  .pitch-setup {
    display: flex;
    gap: 20px;
    align-items: stretch;
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 260px;
  }

  .preview {
    flex: 1;
    min-height: 180px;
  }

  .teams {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .team {
    border: 1px solid var(--team);
    border-radius: 8px;
    padding: 10px;
  }

  .team-head {
    margin-bottom: 8px;
  }

  .player {
    margin-bottom: 4px;
  }

  .anon-toggle {
    margin-bottom: 8px;
    font-size: 13px;
  }

  .anon-toggle input {
    margin-right: 2px;
  }

  .ready {
    color: var(--good);
    font-weight: 600;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    font-size: 12px;
    padding: 4px 9px;
    background: var(--bg);
  }

  .chip.on {
    background: var(--team);
    border-color: var(--team);
    color: #0b1420;
    font-weight: 600;
  }

  .chip.on .dim {
    color: #0b1420;
    opacity: 0.75;
  }

  input[type='color'] {
    width: 34px;
    height: 28px;
    padding: 2px;
  }

  .actions-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .conflicts {
    margin-top: 10px;
    color: var(--bad);
  }

  .conflicts p {
    margin: 2px 0;
  }
</style>
