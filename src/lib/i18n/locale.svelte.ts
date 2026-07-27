export type Locale = 'pl' | 'en' | 'es';

function detectLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith('pl')) return 'pl';
  if (lang.startsWith('es')) return 'es';
  return 'en';
}

/** Reactive current UI language, auto-detected once from the browser at load. */
export const i18n = $state<{ locale: Locale }>({ locale: detectLocale() });
