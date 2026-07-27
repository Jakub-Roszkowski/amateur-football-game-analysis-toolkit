<script lang="ts">
  import type { ActionType, MatchEvent, Point, ShotTarget, TeamId } from '../../lib/types';
  import { isPassLike, otherTeam } from '../../lib/types';
  import { isOnTarget } from '../../lib/geometry/goal';
  import { session } from '../../lib/state/session.svelte';
  import { ACTION_DEFS, ACTION_ORDER, actionLabel, actionSuccessHint, actionFailHint } from '../../lib/recorder/action-defs';
  import GoalMouth from './GoalMouth.svelte';
  import PitchView from './PitchView.svelte';
  import { t } from '../../lib/i18n/translations';

  /** Sentinel for "intercepted, but the interceptor wasn't named" — distinct
   * from '' (out of bounds / no second player), which stays a real option. */
  const INTERCEPTED_UNKNOWN = '__intercepted_unknown__';

  const project = $derived(session.project!);
  const ev = $derived(session.editingEvent!);

  let playerId = $state('');
  let secondPlayerId = $state('');
  let successful = $state(true);
  let isKeyPass = $state(false);
  let seriousMistake = $state(false);
  let selectedType = $state<ActionType>('pass');
  let teamId = $state<TeamId>('home');
  let shotTarget = $state<ShotTarget | null>(null);
  let passStart = $state<Point | null>(null);
  let passEnd = $state<Point | null>(null);
  let movePoint = $state<'start' | 'end'>('end');
  let defenders = $state<Point[]>([]);
  let keeper = $state<Point | null>(null);
  let shotPos = $state<Point | null>(null);
  let frameMode = $state<'defenders' | 'keeper' | 'shot'>('defenders');

  $effect(() => {
    playerId = ev.playerId;
    secondPlayerId = ev.secondPlayerId
      ? ev.secondPlayerId
      : isPassLike(ev.type) && !ev.successful && ev.passOutcome === 'intercepted'
        ? INTERCEPTED_UNKNOWN
        : '';
    successful = ev.successful;
    isKeyPass = ev.type === 'keyPass';
    seriousMistake = !!ev.seriousMistake;
    selectedType = ev.type;
    teamId = ev.teamId;
    shotTarget = ev.shotTarget ?? null;
    passStart = ev.start ? { ...ev.start } : null;
    passEnd = ev.end ? { ...ev.end } : null;
    movePoint = 'end';
    defenders = (ev.shotContext?.defenders ?? []).map((d) => ({ ...d }));
    keeper = ev.shotContext?.keeper ? { ...ev.shotContext.keeper } : null;
    shotPos = ev.type === 'shot' ? { ...ev.start } : null;
    frameMode = 'defenders';
  });

  function pickTarget(target: ShotTarget) {
    shotTarget = target;
    // Blocked or off-target placements can't be goals.
    if ('blocked' in target || 'miss' in target || !isOnTarget(target.gx, target.gy)) successful = false;
  }

  const isPass = $derived(isPassLike(selectedType));
  const canBeMistake = $derived(
    (isPassLike(selectedType) ||
      selectedType === 'groundDuel' ||
      selectedType === 'aerialDuel' ||
      selectedType === 'dribble') &&
      !successful,
  );

  /**
   * Other action types with the exact same shape (finish mode, whether a
   * second player is needed) as the one being edited — safe to retype into
   * without touching any fields beyond `type` itself. Shot is deliberately
   * excluded (goal modal + freeze frame fields make it a special case); pass
   * <-> keyPass already has its own checkbox below.
   */
  const retypeOptions = $derived(
    ACTION_DEFS[selectedType].finish === 'goalModal' || isPassLike(selectedType)
      ? []
      : ACTION_ORDER.filter((a) => ACTION_DEFS[a].finish === ACTION_DEFS[selectedType].finish),
  );

  /** Swapping sides only makes sense when the second player is on the other
   * team and mandatory — duels and fouls, not shots or same-team pairs. */
  const canSwapSides = $derived(
    ACTION_DEFS[selectedType].secondPlayer === 'required' &&
      ACTION_DEFS[selectedType].secondPlayerTeam === 'other',
  );

  function swapSides() {
    const oldPlayer = playerId;
    const oldSecond = secondPlayerId;
    teamId = otherTeam(teamId);
    playerId = oldSecond;
    secondPlayerId = oldPlayer;
    // For duels/dribbles "successful" means the primary player won — swapping
    // who's primary must flip it to keep describing the same real outcome.
    // A foul's outcome field is unused by stats either way, so leave it.
    if (selectedType !== 'foul') successful = !successful;
  }

  function onLineClick(point: Point) {
    if (movePoint === 'start') passStart = point;
    else passEnd = point;
  }

  // --- shot freeze frame editing ---
  const defenderColor = $derived(
    project.teams.find((tm) => tm.id === otherTeam(ev.teamId))?.color ?? '#ff5d5d',
  );
  const shooterColor = $derived(
    project.teams.find((tm) => tm.id === ev.teamId)?.color ?? '#fff',
  );

  const frameMarkers = $derived([
    ...defenders.map((point) => ({ point, color: defenderColor })),
    ...(keeper ? [{ point: keeper, color: '#ffd75e' }] : []),
  ]);

  function onFrameClick(point: Point, add: boolean) {
    if (frameMode === 'shot') {
      shotPos = point; // any button moves the shot
      return;
    }
    if (frameMode === 'keeper') {
      keeper = add ? point : null; // RMB clears the keeper
      return;
    }
    if (add) {
      defenders.push(point);
    } else {
      let best = -1;
      let bestD = 4; // RMB removes the defender within 4 m of the click
      defenders.forEach((d, i) => {
        const dist = Math.hypot(d.x - point.x, d.y - point.y);
        if (dist < bestD) {
          bestD = dist;
          best = i;
        }
      });
      if (best >= 0) defenders.splice(best, 1);
    }
  }

  /** Preview event with the edited line, drawn on the mini pitch. */
  const linePreview = $derived.by(() => {
    if (!isPass || !passStart) return [];
    const snap = $state.snapshot(ev) as MatchEvent;
    return [{ ...snap, start: passStart, end: passEnd ?? undefined, successful }];
  });

  const primaryTeam = $derived(project.teams.find((tm) => tm.id === teamId)!);
  const def = $derived(ACTION_DEFS[selectedType]);
  const failedPass = $derived(isPassLike(selectedType) && !successful);
  // Failed passes pair with the interceptor (opponent); everything else
  // follows the action definition.
  const secondTeamId = $derived(
    failedPass || def.secondPlayerTeam === 'other' ? otherTeam(teamId) : teamId,
  );
  const secondTeam = $derived(project.teams.find((tm) => tm.id === secondTeamId)!);

  function save() {
    const before = $state.snapshot(ev) as MatchEvent;
    const after: MatchEvent = {
      ...before,
      type: selectedType,
      teamId,
      playerId,
      secondPlayerId: secondPlayerId && secondPlayerId !== INTERCEPTED_UNKNOWN ? secondPlayerId : undefined,
      successful,
    };
    if (isPassLike(after.type)) {
      after.type = isKeyPass ? 'keyPass' : 'pass';
      if (after.successful) delete after.passOutcome;
      else after.passOutcome = secondPlayerId ? 'intercepted' : 'out';
    }
    if (after.type === 'shot' && shotTarget) {
      after.shotTarget = $state.snapshot(shotTarget) as ShotTarget;
      if ('blocked' in after.shotTarget) after.successful = false;
    }
    if (after.type === 'shot') {
      after.shotContext =
        defenders.length > 0 || keeper
          ? {
              defenders: $state.snapshot(defenders) as Point[],
              keeper: keeper ? ($state.snapshot(keeper) as Point) : undefined,
            }
          : undefined;
      if (shotPos) after.start = $state.snapshot(shotPos) as Point;
    }
    if (isPassLike(after.type)) {
      if (passStart) after.start = $state.snapshot(passStart) as Point;
      if (passEnd) after.end = $state.snapshot(passEnd) as Point;
    }
    if (seriousMistake && !after.successful) after.seriousMistake = true;
    else delete after.seriousMistake;
    session.updateEvent(ev, after);
    session.editingEvent = null;
  }

  function remove() {
    session.deleteEvent(ev);
  }
</script>

<div class="modal-backdrop">
  <div class="modal">
    <h2>{t('record.eventEdit.heading', { label: actionLabel(selectedType) })}</h2>

    <div class="grid">
      {#if retypeOptions.length > 1}
        <label for="ee-type">{t('record.eventEdit.typeLabel')}</label>
        <select id="ee-type" bind:value={selectedType}>
          {#each retypeOptions as a (a)}
            <option value={a}>{actionLabel(a)}</option>
          {/each}
        </select>
      {/if}

      <label for="ee-player">{t('record.eventEdit.player', { team: primaryTeam.name })}</label>
      <select id="ee-player" bind:value={playerId}>
        {#each primaryTeam.players as p (p.id)}
          <option value={p.id}>{p.number != null ? `${p.number} ` : ''}{p.name || t('common.unnamed')}</option>
        {/each}
      </select>

      {#if def.secondPlayer !== 'none'}
        <label for="ee-second">
          {failedPass
            ? t('record.eventEdit.interceptedBy', { team: secondTeam.name })
            : t('record.eventEdit.secondPlayer', { team: secondTeam.name })}
        </label>
        <select id="ee-second" bind:value={secondPlayerId}>
          {#if failedPass}
            <option value="">{t('record.eventEdit.outOfBoundsOption')}</option>
            <option value={INTERCEPTED_UNKNOWN}>{t('record.eventEdit.interceptedUnnamedOption')}</option>
          {:else}
            <option value="">{t('common.none')}</option>
          {/if}
          {#each secondTeam.players as p (p.id)}
            <option value={p.id}>{p.number != null ? `${p.number} ` : ''}{p.name || t('common.unnamed')}</option>
          {/each}
        </select>
      {/if}

      {#if canSwapSides}
        <span></span>
        <button onclick={swapSides} title={t('record.eventEdit.swapSidesHint')} style="justify-self: start">
          ⇄ {t('record.eventEdit.swapSidesBtn')}
        </button>
      {/if}

      {#if isPass}
        <label for="ee-keypass">{actionLabel('keyPass')}</label>
        <label class="check" for="ee-keypass">
          <input id="ee-keypass" type="checkbox" bind:checked={isKeyPass} />
          {t('record.eventEdit.keyPassHint')}
        </label>
      {/if}

      {#if !def.neutralOutcome}
        <label for="ee-success">{t('record.eventEdit.outcomeLabel')}</label>
        <select id="ee-success" bind:value={successful}>
          <option value={true}>{t('record.eventEdit.successfulOption', { hint: actionSuccessHint(selectedType) })}</option>
          <option value={false}>{t('record.eventEdit.unsuccessfulOption', { hint: actionFailHint(selectedType) })}</option>
        </select>
      {/if}

      {#if canBeMistake}
        <label for="ee-mistake">{t('record.eventEdit.seriousMistakeLabel')}</label>
        <label class="check" for="ee-mistake">
          <input id="ee-mistake" type="checkbox" bind:checked={seriousMistake} />
          {t('record.eventEdit.seriousMistakeHint')}
        </label>
      {/if}
    </div>

    {#if ev.type === 'shot'}
      <div class="goal-edit">
        <p class="dim" style="margin: 12px 0 6px">
          {t('record.eventEdit.shotPlacementHint')}
        </p>
        <GoalMouth target={shotTarget} onpick={pickTarget} />
      </div>

      <div class="frame-edit">
        <div class="row" style="margin: 12px 0 6px">
          <span class="dim">{t('record.eventEdit.freezeFramePrefix')}</span>
          <button
            class="seg"
            class:on={frameMode === 'defenders'}
            onclick={() => (frameMode = 'defenders')}
          >
            {t('record.eventEdit.defendersBtn', { count: defenders.length })}
          </button>
          <button class="seg" class:on={frameMode === 'keeper'} onclick={() => (frameMode = 'keeper')}>
            {t('record.eventEdit.keeperWord')} {keeper ? '●' : '○'}
          </button>
          <button class="seg" class:on={frameMode === 'shot'} onclick={() => (frameMode = 'shot')}>
            {t('record.eventEdit.shotPositionBtn')}
          </button>
          <span class="dim">{t('record.eventEdit.lmbRmbHint', { lmb: t('common.lmb'), rmb: t('common.rmb') })}</span>
        </div>
        <div class="line-pitch">
          <PitchView
            length={project.pitch.length}
            width={project.pitch.width}
            teams={project.teams}
            interactive
            onPitchClick={onFrameClick}
            draftPoint={shotPos ?? ev.start}
            draftColor={shooterColor}
            extraPoints={frameMarkers}
          />
        </div>
      </div>
    {/if}

    {#if isPass}
      <div class="line-edit">
        <div class="row" style="margin: 12px 0 6px">
          <span class="dim">{t('record.eventEdit.passLinePrefix')}</span>
          <button class="seg" class:on={movePoint === 'start'} onclick={() => (movePoint = 'start')}>
            {t('record.eventEdit.startBtn')}
          </button>
          <button class="seg" class:on={movePoint === 'end'} onclick={() => (movePoint = 'end')}>
            {t('record.eventEdit.endBtn')}
          </button>
        </div>
        <div class="line-pitch">
          <PitchView
            length={project.pitch.length}
            width={project.pitch.width}
            events={linePreview}
            teams={project.teams}
            highlightId={ev.id}
            interactive
            onPitchClick={onLineClick}
          />
        </div>
      </div>
    {/if}

    <div class="row buttons">
      <button class="danger" onclick={remove}>{t('record.eventEdit.deleteEvent')}</button>
      <div class="grow"></div>
      <button onclick={() => (session.editingEvent = null)}>{t('common.cancel')}</button>
      <button class="primary" onclick={save}>{t('common.save')}</button>
    </div>
  </div>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px 14px;
    align-items: center;
    min-width: 380px;
  }

  .buttons {
    margin-top: 16px;
  }

  .line-pitch {
    height: 260px;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--text);
  }

  .seg {
    padding: 2px 10px;
    font-size: 12px;
  }

  .seg.on {
    background: var(--accent);
    border-color: var(--accent);
    color: #0b1420;
    font-weight: 600;
  }

  .grow {
    flex: 1;
  }
</style>
