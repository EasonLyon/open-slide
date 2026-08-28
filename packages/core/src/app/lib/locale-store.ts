import config from 'virtual:open-slide/config';
import { useSyncExternalStore } from 'react';
import { en } from '../../locale/en';
import { ja } from '../../locale/ja';
import { ms } from '../../locale/ms';
import type { Locale } from '../../locale/types';
import { zhCN } from '../../locale/zh-cn';
import { zhTW } from '../../locale/zh-tw';

export type LocaleId = Locale['id'];

const LOCALES: Record<LocaleId, Locale> = {
  en,
  'zh-TW': zhTW,
  'zh-CN': zhCN,
  ja,
  ms,
};

const ALL_LOCALE_OPTIONS: ReadonlyArray<{ id: LocaleId; label: string }> = [
  { id: 'en', label: 'English' },
  { id: 'zh-TW', label: '繁體中文' },
  { id: 'zh-CN', label: '简体中文' },
  { id: 'ja', label: '日本語' },
  { id: 'ms', label: 'Bahasa Melayu' },
];

const supportedLocaleIds = new Set<LocaleId>(
  config.supportedLocales ?? ALL_LOCALE_OPTIONS.map((o) => o.id),
);

export const LOCALE_OPTIONS = ALL_LOCALE_OPTIONS.filter((option) =>
  supportedLocaleIds.has(option.id),
);

const STORAGE_KEY = 'open-slide:locale';
const configLocale = config.locale as Locale | undefined;

function isLocaleId(value: string | null): value is LocaleId {
  return value !== null && value in LOCALES;
}

function readStored(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLocaleId(stored) && supportedLocaleIds.has(stored)) return LOCALES[stored];
  } catch {}
  if (configLocale && supportedLocaleIds.has(configLocale.id)) return configLocale;
  return LOCALES[LOCALE_OPTIONS[0]?.id ?? 'en'];
}

// A module-level store (rather than React context) so every React root the
// runtime mounts — the app shell plus the standalone roots used for HTML/PDF
// export — shares one locale without needing a provider above each of them.
let current: Locale = readStored();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Locale {
  return current;
}

export function setLocale(id: LocaleId): void {
  current = LOCALES[id];
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {}
  for (const listener of listeners) listener();
}

export function useLocaleValue(): Locale {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
