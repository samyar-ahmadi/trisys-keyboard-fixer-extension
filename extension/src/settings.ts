import type { ConvertMode } from '@keyboard-fixer/core';

export type ThemeSetting = 'system' | 'light' | 'dark';

export interface Settings {
  mode: ConvertMode;
  theme: ThemeSetting;
}

export const DEFAULT_SETTINGS: Settings = {
  mode: 'auto',
  theme: 'system',
};

export const DIRECTION_LABEL_FA: Record<'en-to-fa' | 'fa-to-en', string> = {
  'en-to-fa': 'انگلیسی به فارسی',
  'fa-to-en': 'فارسی به انگلیسی',
};

export function normalizeMode(value: unknown): ConvertMode {
  return value === 'en-to-fa' || value === 'fa-to-en' ? value : 'auto';
}

export function normalizeTheme(value: unknown): ThemeSetting {
  return value === 'light' || value === 'dark' ? value : 'system';
}

export function applyTheme(theme: ThemeSetting): void {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
}

const hasChromeStorage = (): boolean =>
  typeof chrome !== 'undefined' && typeof chrome.storage !== 'undefined' && !!chrome.storage.sync;

export async function loadSettings(): Promise<Settings> {
  if (!hasChromeStorage()) return { ...DEFAULT_SETTINGS };
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return {
    mode: normalizeMode(stored.mode),
    theme: normalizeTheme(stored.theme),
  };
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  if (!hasChromeStorage()) return;
  await chrome.storage.sync.set(patch);
}
