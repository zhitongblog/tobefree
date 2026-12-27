import { ui, defaultLang, languages, type UiKey } from './ui';

export type Lang = keyof typeof ui;

export const locales = Object.keys(ui) as Lang[];

export function isRtl(lang: Lang): boolean {
  return lang === 'ar';
}

export function htmlLangTag(lang: Lang): string {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'ar') return 'ar';
  return 'en';
}

export function ogLocaleTag(lang: Lang): string {
  if (lang === 'zh') return 'zh_CN';
  if (lang === 'ar') return 'ar_AR';
  return 'en_US';
}

export function localeLabel(lang: Lang): string {
  return languages[lang] ?? lang;
}

/** Extract the current locale from a URL like /zh/tools/obsidian. */
export function getLangFromUrl(url: URL): Lang {
  const [, lang] = url.pathname.split('/');
  if (lang in ui) return lang as Lang;
  return defaultLang as Lang;
}

/** Returns a translator bound to a locale. Falls back to English, then default language. */
export function useTranslations(lang: Lang) {
  return function t(key: UiKey, vars?: Record<string, string | number>): string {
    let str: string = ui[lang][key] ?? ui.en[key] ?? ui[defaultLang as Lang][key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return str;
  };
}

/** Build a locale-prefixed path: localizedPath('zh', '/tools') -> '/zh/tools'. */
export function localizedPath(lang: Lang, path = ''): string {
  const clean = path.replace(/^\/+/, '');
  return clean ? `/${lang}/${clean}` : `/${lang}/`;
}

/** Other locales (for language switcher and hreflang). */
export function altLangs(lang: Lang): Lang[] {
  return locales.filter((l) => l !== lang);
}

/** The primary alternate locale (kept for backwards compatibility). */
export function altLang(lang: Lang): Lang {
  return lang === 'zh' ? 'en' : 'zh';
}

/** Same page in another language, preserving the sub-path. */
export function altLangPath(url: URL, targetOrCurrent: Lang, explicitTarget?: Lang): string {
  const rest = url.pathname.split('/').slice(2).join('/');
  const target = explicitTarget ?? altLang(targetOrCurrent);
  return localizedPath(target, rest);
}

/** Safely pick a localized string with fallback: target -> en -> zh. */
export function pickLoc(
  text: { zh: string; en: string; ar?: string },
  lang: Lang,
): string {
  return text[lang] ?? text.en ?? text.zh;
}

/** Safely pick a localized string array with fallback: target -> en -> zh. */
export function pickList<T>(
  list: { zh: T[]; en: T[]; ar?: T[] },
  lang: Lang,
): T[] {
  return list[lang] ?? list.en ?? list.zh;
}
