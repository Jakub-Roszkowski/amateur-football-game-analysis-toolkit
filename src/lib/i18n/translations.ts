import { i18n } from './locale.svelte';
import { en } from './en';
import { pl } from './pl';
import { es } from './es';

/**
 * One file per language (`en.ts`/`pl.ts`/`es.ts`) — `pl`/`es` are typed
 * against `en`'s keys (`Record<keyof typeof en, string>`), so adding a key
 * to one without the others is a compile error, same guarantee the old
 * single-file dict had via `satisfies Record<string, Entry>`.
 */
const locales = { en, pl, es };

export type TranslationKey = keyof typeof en;

/** Look up a UI string in the current locale, substituting any `{var}` placeholders. */
export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  let str: string = locales[i18n.locale][key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}
