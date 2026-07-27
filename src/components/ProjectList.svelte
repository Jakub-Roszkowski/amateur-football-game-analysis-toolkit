<script lang="ts">
  import type { Project } from '../lib/types';
  import * as db from '../lib/db/db';
  import { session } from '../lib/state/session.svelte';
  import { createProject } from '../lib/project';
  import { downloadProjectJson, parseProjectDump } from '../lib/export/json';
  import { t, type TranslationKey } from '../lib/i18n/translations';
  import { i18n } from '../lib/i18n/locale.svelte';

  let projects = $state<Project[]>([]);
  let loading = $state(true);
  let missingVideos = $state<string[]>([]);
  let relinkOpen = $state(false);

  async function refresh() {
    loading = true;
    projects = await db.listProjects();
    loading = false;
  }

  void refresh();

  function newProject() {
    session.closeProject();
    session.project = createProject();
    session.events = [];
    session.screen = 'setup';
  }

  async function openProject(p: Project) {
    const missing = await session.enterProject(p);
    if (missing.length > 0) {
      missingVideos = missing;
      relinkOpen = true;
    } else {
      session.screen = 'record';
    }
  }

  async function relink(videoId: string) {
    const ok = await session.relinkVideo(videoId);
    if (ok) missingVideos = missingVideos.filter((id) => id !== videoId);
    if (missingVideos.length === 0) {
      relinkOpen = false;
      session.screen = 'record';
    }
  }

  function continueAnyway() {
    relinkOpen = false;
    session.screen = 'record';
  }

  async function removeProject(p: Project) {
    if (!window.confirm(t('projectList.deleteConfirm', { name: p.name }))) return;
    await db.deleteProject(p.id);
    await refresh();
  }

  async function exportProject(p: Project) {
    const events = await db.getEvents(p.id);
    downloadProjectJson(p, events);
  }

  let importInput: HTMLInputElement;

  async function importProject(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const dump = parseProjectDump(await file.text());
      let project = dump.project;
      const existing = await db.getProject(project.id);
      if (existing) {
        const overwrite = window.confirm(
          t('projectList.import.overwriteConfirm', { name: existing.name }),
        );
        if (!overwrite) {
          project = { ...project, id: crypto.randomUUID(), name: `${project.name} (imported)` };
        }
      }
      await db.saveProject(project);
      await db.replaceEvents(project.id, dump.events);
      await refresh();
      session.toast(t('projectList.import.success'));
    } catch (err) {
      console.error(err);
      session.toast(t('projectList.import.failed'));
    }
  }

  function videoName(id: string): string {
    return session.project?.videos.find((v) => v.id === id)?.fileName ?? id;
  }

  /** Locale-correct plural category ('one' / 'few' / 'many') for a count. */
  function videoCountLabel(n: number): string {
    const category = new Intl.PluralRules(i18n.locale === 'pl' ? 'pl' : 'en').select(n);
    const key: TranslationKey =
      category === 'one'
        ? 'projectList.videoCount.one'
        : category === 'few'
          ? 'projectList.videoCount.few'
          : 'projectList.videoCount.many';
    return t(key, { count: n });
  }
</script>

<div class="wrap">
  <header>
    <h1>⚽ Tartak Analizato-inator</h1>
    <p class="dim">{t('projectList.tagline')}</p>
  </header>

  <div class="row actions">
    <button class="primary" onclick={newProject}>{t('projectList.newProject')}</button>
    <button onclick={() => importInput.click()}>{t('projectList.importProject')}</button>
    <input
      type="file"
      accept="application/json"
      bind:this={importInput}
      onchange={importProject}
      style="display:none"
    />
  </div>

  {#if loading}
    <p class="dim">{t('common.loading')}</p>
  {:else if projects.length === 0}
    <p class="dim">{t('projectList.empty')}</p>
  {:else}
    <ul class="projects">
      {#each projects as p (p.id)}
        <li>
          <button class="open" onclick={() => openProject(p)}>
            <span class="name">{p.name}</span>
            <span class="dim">
              {p.teams[0].name} {t('projectList.vs')} {p.teams[1].name} ·
              {videoCountLabel(p.videos.length)} · {new Date(p.createdAt).toLocaleDateString()}
            </span>
          </button>
          <button
            onclick={() => exportProject(p)}
            title={t('projectList.exportTitle', { importLabel: t('projectList.importProject') })}
          >
            {t('projectList.export')}
          </button>
          <button class="danger" onclick={() => removeProject(p)} title={t('projectList.deleteTitle')}>✕</button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

{#if relinkOpen}
  <div class="modal-backdrop">
    <div class="modal">
      <h2>{t('projectList.relink.heading')}</h2>
      <p class="dim">
        {t('projectList.relink.body')}
      </p>
      {#each missingVideos as id (id)}
        <div class="row relink-row">
          <span class="grow">{videoName(id)}</span>
          <button class="primary" onclick={() => relink(id)}>{t('projectList.relink.locate')}</button>
        </div>
      {/each}
      <div class="row" style="justify-content: flex-end; margin-top: 12px">
        <button onclick={continueAnyway}>{t('projectList.relink.continue')}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .wrap {
    max-width: 760px;
    margin: 0 auto;
    padding: 48px 24px;
    height: 100%;
    overflow: auto;
  }

  header {
    margin-bottom: 24px;
  }

  .actions {
    margin-bottom: 20px;
  }

  .projects {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .projects li {
    display: flex;
    gap: 8px;
    align-items: stretch;
  }

  .open {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    text-align: left;
    padding: 10px 14px;
    background: var(--bg-panel);
  }

  .name {
    font-weight: 600;
    font-size: 15px;
  }

  .grow {
    flex: 1;
  }

  .relink-row {
    padding: 6px 0;
    border-bottom: 1px solid var(--border);
  }
</style>
