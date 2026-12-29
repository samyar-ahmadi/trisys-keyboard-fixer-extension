import { convert, type ConvertMode } from '@keyboard-fixer/core';
import {
  DIRECTION_LABEL_FA,
  applyTheme,
  loadSettings,
  normalizeMode,
  normalizeTheme,
  saveSettings,
} from './settings';

const input = document.getElementById('kf-input') as HTMLTextAreaElement;
const output = document.getElementById('kf-output') as HTMLTextAreaElement;
const statusEl = document.getElementById('kf-status') as HTMLElement;
const copyBtn = document.getElementById('kf-copy') as HTMLButtonElement;
const settingsLink = document.getElementById('kf-settings') as HTMLAnchorElement;
const pageState = document.getElementById('kf-page-state') as HTMLElement;
const modeButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-mode]'),
);

let mode: ConvertMode = 'auto';
let copyResetTimer: number | undefined;

const COPY_LABEL = copyBtn.querySelector<HTMLElement>('[data-label]');
const COPY_ICON = copyBtn.querySelector<HTMLElement>('[data-icon]');

function render(): void {
  const raw = input.value;
  const result = raw ? convert(raw, mode) : { text: '', direction: null, changed: false };

  output.value = result.text;
  output.lang = result.direction === 'fa-to-en' ? 'en' : 'fa';

  if (result.direction && result.changed) {
    statusEl.textContent = `تبدیل ${DIRECTION_LABEL_FA[result.direction]}`;
    statusEl.hidden = false;
  } else {
    statusEl.hidden = true;
  }

  copyBtn.disabled = output.value.length === 0;
}

function setMode(next: ConvertMode): void {
  mode = normalizeMode(next);
  for (const btn of modeButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode));
  }
  render();
  void saveSettings({ mode });
}

function setCopied(copied: boolean): void {
  window.clearTimeout(copyResetTimer);
  if (!COPY_LABEL || !COPY_ICON) return;
  COPY_LABEL.textContent = copied ? 'کپی شد' : 'کپی خروجی';
  COPY_ICON.dataset.state = copied ? 'done' : 'copy';
  if (copied) {
    copyResetTimer = window.setTimeout(() => {
      if (COPY_LABEL) COPY_LABEL.textContent = 'کپی خروجی';
      if (COPY_ICON) COPY_ICON.dataset.state = 'copy';
    }, 1600);
  }
}

async function copyOutput(): Promise<void> {
  const text = output.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    output.focus();
    output.select();
    document.execCommand('copy');
  }
  setCopied(true);
}

async function refreshPageState(): Promise<void> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.query) return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = tab?.url ?? '';
    if (!/^https?:\/\//.test(url)) {
      pageState.textContent = 'این صفحه پشتیبانی نمی‌شود. روی صفحه‌های وب کار می‌کند.';
      return;
    }
    if (tab?.id != null) {
      const reply = (await chrome.tabs.sendMessage(tab.id, { type: 'keyboard-fixer:ping' })) as
        | { ok?: boolean }
        | undefined;
      if (reply?.ok) {
        pageState.textContent = 'فعال در این صفحه است.';
        return;
      }
    }
    pageState.textContent = 'در این تب فعال نیست. این تب را رفرش کنید.';
  } catch {
    pageState.textContent = 'در این تب فعال نیست. این تب را رفرش کنید.';
  }
}

async function init(): Promise<void> {
  const settings = await loadSettings();
  applyTheme(settings.theme);
  mode = settings.mode;
  for (const btn of modeButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode));
  }

  input.addEventListener('input', render);
  for (const btn of modeButtons) {
    btn.addEventListener('click', () => setMode(btn.dataset.mode as ConvertMode));
  }
  copyBtn.addEventListener('click', () => void copyOutput());
  settingsLink.addEventListener('click', (event) => {
    event.preventDefault();
    if (typeof chrome !== 'undefined' && chrome.runtime?.openOptionsPage) {
      void chrome.runtime.openOptionsPage();
    } else {
      window.location.href = 'options.html';
    }
  });

  // Theme may change in another open page (options).
  if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      if (changes.mode) setMode(changes.mode.newValue);
      if (changes.theme) applyTheme(normalizeTheme(changes.theme.newValue));
    });
  }

  render();
  input.focus();
  void refreshPageState();
}

void init();
