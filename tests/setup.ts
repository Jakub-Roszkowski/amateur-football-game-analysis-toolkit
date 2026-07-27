import { i18n } from '../src/lib/i18n/locale.svelte';

// Locale auto-detection reads `navigator.language`, which Node's built-in
// `navigator` sets from the OS locale (not "en-US" as jsdom would) — on a
// non-English machine that silently flips every `t()` call to Polish and
// breaks tests written against the English copy. Pin it for determinism,
// independent of whatever machine/CI runner executes the suite.
i18n.locale = 'en';
