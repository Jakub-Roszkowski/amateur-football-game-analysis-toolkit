<script lang="ts">
  import { session } from '../../lib/state/session.svelte';
  import { playerById } from '../../lib/stats/aggregate';
  import GoalMouth from './GoalMouth.svelte';
  import { t } from '../../lib/i18n/translations';

  const draft = $derived(session.draft);
  const project = $derived(session.project!);
  const keeperName = $derived(
    draft.secondPlayerId ? (playerById(project.teams, draft.secondPlayerId)?.name ?? '') : '',
  );
</script>

<div class="modal-backdrop">
  <div class="modal goal-modal">
    <h2>
      {t('record.goalModal.heading')}
      <span class="dim" style="font-weight: 400">
        — {draft.successful ? t('describe.shot.goal') : t('record.goalModal.savedOffBlocked')}
        {#if keeperName}· {t('record.eventEdit.keeperWord')}: {keeperName}{/if}
      </span>
    </h2>

    <GoalMouth onpick={(target) => session.dispatch({ kind: 'goalTarget', target })} />

    <p class="dim hint">
      {t('record.goalModal.hintPrefix')}
      <kbd>Esc</kbd> {t('record.goalModal.hintSuffix')}
    </p>
  </div>
</div>

<style>
  .goal-modal {
    width: min(92vw, 860px);
  }

  .hint {
    margin: 10px 0 0;
    font-size: 12px;
  }
</style>
