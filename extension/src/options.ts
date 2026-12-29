import type { ConvertMode } from '@keyboard-fixer/core';
import {
  applyTheme,
  loadSettings,
  normalizeMode,
  normalizeTheme,
  saveSettings,
  type ThemeSetting,
} from './settings';

const modeButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-mode]'),
);
const themeButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-theme-option]'),
);
const shortcutValue = document.getElementById('kf-shortcut') as HTMLElement;
const shortcutBtn = document.getElementById('kf-shortcut-btn') as HTMLButtonElement;

let mode: ConvertMode = 'auto';
let theme: ThemeSetting = 'system';

function press(buttons: HTMLButtonElement[], attr: string, value: string): void {
  for (const btn of buttons) {
    btn.setAttribute('aria-pressed', String(btn.dataset[attr] === value));
  }
}

const hasChrome = (): boolean => typeof chrome !== 'undefined' && !!chrome.commands;

async function refreshShortcut(): Promise<void> {
  if (!hasChrome()) {
    shortcutValue.textContent = '—';
    return;
  }
  const commands = await chrome.commands.getAll();
  const command = commands.find((item) => item.name === 'convert-selection');
  const shortcut = command?.shortcut?.trim();
  // Chrome rejects Alt+Shift+C as a browser command (it stays empty), but the
  // extension listens for it inside pages. Show the real default in that case.
  shortcutValue.textContent = shortcut ? shortcut : 'Alt+Shift+C';
  shortcutValue.dir = 'ltr';
}

function bindMode(): void {
  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      mode = normalizeMode(btn.dataset.mode);
      press(modeButtons, 'mode', mode);
      void saveSettings({ mode });
    });
  }
}

function bindTheme(): void {
  for (const btn of themeButtons) {
    btn.addEventListener('click', () => {
      theme = normalizeTheme(btn.dataset.themeOption);
      press(themeButtons, 'themeOption', theme);
      applyTheme(theme);
      void saveSettings({ theme });
    });
  }
}

async function init(): Promise<void> {
  const settings = await loadSettings();
  mode = settings.mode;
  theme = settings.theme;
  press(modeButtons, 'mode', mode);
  press(themeButtons, 'themeOption', theme);
  applyTheme(theme);

  bindMode();
  bindTheme();

  shortcutBtn.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
      void chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
    }
  });

  if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      if (changes.mode) {
        mode = normalizeMode(changes.mode.newValue);
        press(modeButtons, 'mode', mode);
      }
      if (changes.theme) {
        theme = normalizeTheme(changes.theme.newValue);
        press(themeButtons, 'themeOption', theme);
        applyTheme(theme);
      }
    });
  }

  await refreshShortcut();
}

void init();
