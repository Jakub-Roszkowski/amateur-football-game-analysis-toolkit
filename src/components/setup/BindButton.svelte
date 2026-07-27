<script lang="ts">
  import type { KeyBind } from '../../lib/types';
  import { bindLabel, mouseCode, RESERVED_CODES, RESERVED_MOUSE_BUTTONS } from '../../lib/input/keymap';
  import { t } from '../../lib/i18n/translations';

  interface Props {
    bind: KeyBind;
    /** Whether Shift is part of the binding (players) or ignored (actions). */
    allowShift?: boolean;
    conflict?: boolean;
    onchange: (bind: KeyBind) => void;
  }

  let { bind, allowShift = true, conflict = false, onchange }: Props = $props();

  let arming = $state(false);
  let btn: HTMLButtonElement;

  function onKeydown(e: KeyboardEvent) {
    if (!arming) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.code === 'Escape') {
      arming = false;
      return;
    }
    if (RESERVED_CODES.has(e.code)) {
      if (e.code.startsWith('Shift')) return; // waiting for the actual key
      return;
    }
    onchange({ code: e.code, shift: allowShift && e.shiftKey });
    arming = false;
    btn.blur();
  }

  function onMousedown(e: MouseEvent) {
    if (!arming) return; // lets the click that opened arming mode itself through
    if (RESERVED_MOUSE_BUTTONS.has(e.button)) return; // left/right stay pitch-only; keep waiting
    e.preventDefault();
    e.stopPropagation();
    onchange({ code: mouseCode(e.button), shift: allowShift && e.shiftKey });
    arming = false;
    btn.blur();
  }

  function onContextMenu(e: MouseEvent) {
    if (arming) e.preventDefault(); // right-click isn't bindable; just swallow the menu
  }
</script>

<svelte:window onkeydown={onKeydown} onmousedown={onMousedown} oncontextmenu={onContextMenu} />

<button
  bind:this={btn}
  class:arming
  class:conflict
  title={arming ? t('setup.bindButton.armingTitle') : t('setup.bindButton.idleTitle')}
  onclick={() => (arming = !arming)}
>
  {#if arming}…{:else}<kbd>{bindLabel(allowShift ? bind : { ...bind, shift: false })}</kbd>{/if}
</button>

<style>
  button {
    min-width: 46px;
    padding: 3px 6px;
  }

  button.arming {
    border-color: var(--accent);
    background: var(--accent);
    color: #0b1420;
  }

  button.conflict {
    border-color: var(--bad);
  }

  button.conflict kbd {
    color: var(--bad);
  }
</style>
