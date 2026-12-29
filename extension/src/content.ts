/**
 * Content script:
 * - converts the selection, the focused field or the focused contenteditable element;
 * - listens for the default shortcut Alt+Shift+C inside the page (fallback when
 *   the browser command is not assigned or conflicts with the OS);
 * - shows a small floating button next to a text selection.
 */

import { convert, type ConvertMode } from '@keyboard-fixer/core';

const CONVERT_MESSAGE = 'keyboard-fixer:convert-selection';
const PING_MESSAGE = 'keyboard-fixer:ping';
const TEXT_INPUT_TYPES = new Set(['text', 'search', 'url', 'tel', 'email']);
const DEDUPE_MS = 400;

let mode: ConvertMode = 'auto';
let lastConvertAt = 0;

function normalizeMode(value: unknown): ConvertMode {
  return value === 'en-to-fa' || value === 'fa-to-en' ? value : 'auto';
}

function loadSettings(): void {
  try {
    chrome.storage.sync
      .get({ mode: 'auto' })
      .then((stored) => {
        mode = normalizeMode(stored.mode);
        hideFab();
      })
      .catch(() => {
        /* keep default */
      });
  } catch {
    /* storage is not available in this context */
  }
}

loadSettings();

try {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.mode) {
      mode = normalizeMode(changes.mode.newValue);
      hideFab();
    }
  });
} catch {
  /* storage is not available in this context */
}

/* -------------------------------------------------------------------------- */
/* Editable helpers                                                           */
/* -------------------------------------------------------------------------- */

function isEditableField(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  if (el instanceof HTMLInputElement) {
    return TEXT_INPUT_TYPES.has(el.type) && !el.readOnly && !el.disabled;
  }
  return false;
}

function editableRootOf(node: Node | null): HTMLElement | null {
  let el: Element | null =
    node instanceof Element ? node : node ? node.parentElement : null;
  while (el) {
    if (el instanceof HTMLElement && el.isContentEditable) return el;
    el = el.parentElement;
  }
  if (document.designMode === 'on' && document.body) return document.body;
  return null;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Node)) return false;
  if (isEditableField(target instanceof Element ? target : target.parentElement)) return true;
  return editableRootOf(target) !== null;
}

function safeFocus(el: HTMLElement): void {
  try {
    el.focus({ preventScroll: true });
  } catch {
    /* ignore */
  }
}

function dispatchInput(
  el: HTMLElement,
  text: string,
  oldValue?: string,
): void {
  // Some frameworks (React) track the last value on the element. Reset the
  // tracker so the input event is treated as a real user change.
  const tracker = (el as unknown as { _valueTracker?: { setValue?: (v: string) => void } })
    ._valueTracker;
  if (tracker?.setValue && oldValue !== undefined) {
    try {
      tracker.setValue(oldValue);
    } catch {
      /* ignore */
    }
  }
  let event: Event;
  try {
    event = new InputEvent('input', {
      bubbles: true,
      cancelable: false,
      inputType: 'insertText',
      data: text,
    });
  } catch {
    event = new Event('input', { bubbles: true });
  }
  el.dispatchEvent(event);
}

function setNativeValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string,
  text: string,
): void {
  const oldValue = el.value;
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const own = Object.getOwnPropertyDescriptor(el, 'value');
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
  // If the page defined its own value property, it may need the own setter too.
  if (own?.set && el.value !== value) own.set.call(el, value);
  dispatchInput(el, text, oldValue);
}

function replaceFieldRange(
  el: HTMLInputElement | HTMLTextAreaElement,
  start: number,
  end: number,
  text: string,
): void {
  safeFocus(el);
  try {
    el.setSelectionRange(start, end);
  } catch {
    /* some input types do not support selection */
  }

  let ok = false;
  try {
    ok = document.execCommand('insertText', false, text);
  } catch {
    ok = false;
  }

  // execCommand keeps the browser undo history. If it did not work (some
  // React or custom fields), set the value with the native setter instead.
  if (!ok || el.value.slice(start, start + text.length) !== text) {
    const next = el.value.slice(0, start) + text + el.value.slice(end);
    setNativeValue(el, next, text);
  }
  try {
    el.setSelectionRange(start, start + text.length);
  } catch {
    /* ignore */
  }
}

function convertField(el: HTMLInputElement | HTMLTextAreaElement): boolean {
  let start = el.selectionStart ?? 0;
  let end = el.selectionEnd ?? 0;
  if (start === end) {
    start = 0;
    end = el.value.length;
  }
  const raw = el.value.slice(start, end);
  if (!raw) return false;

  const result = convert(raw, mode);
  if (!result.changed) return false;

  replaceFieldRange(el, start, end, result.text);
  return true;
}

function insertIntoRange(
  range: Range,
  root: HTMLElement | null,
  text: string,
): boolean {
  const selection = window.getSelection();
  if (root) safeFocus(root);

  if (selection) {
    selection.removeAllRanges();
    selection.addRange(range);
    let ok = false;
    try {
      ok = document.execCommand('insertText', false, text);
    } catch {
      ok = false;
    }
    if (ok) {
      dispatchInput(root ?? document.body, text);
      return true;
    }
  }

  // Fallback: change the DOM directly and notify the page.
  range.deleteContents();
  const node = document.createTextNode(text);
  range.insertNode(node);
  if (selection) {
    selection.removeAllRanges();
    const after = document.createRange();
    after.setStartAfter(node);
    after.collapse(true);
    selection.addRange(after);
  }
  dispatchInput(root ?? document.body, text);
  return true;
}

function convertRange(range: Range): boolean {
  const raw = range.toString();
  if (!raw) return false;

  const result = convert(raw, mode);
  if (!result.changed) return false;

  const ancestor =
    range.commonAncestorContainer instanceof Element
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
  const root = editableRootOf(ancestor);
  return insertIntoRange(range, root, result.text);
}

function convertEditable(root: HTMLElement): boolean {
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    if (!range.collapsed && root.contains(range.commonAncestorContainer)) {
      return convertRange(range);
    }
  }

  // No selection inside the element: convert the whole element.
  const whole = document.createRange();
  whole.selectNodeContents(root);
  return convertRange(whole);
}

function selectionRange(): Range | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  return range.collapsed ? null : range;
}

function convertCurrent(): boolean {
  const active = document.activeElement;

  if (isEditableField(active)) {
    return convertField(active);
  }

  const range = selectionRange();
  if (range) {
    const root = editableRootOf(
      range.commonAncestorContainer instanceof Element
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement,
    );
    if (root) return convertRange(range);
  }

  if (active instanceof HTMLElement && active.isContentEditable) {
    return convertEditable(active);
  }

  if (range) return convertRange(range);

  return false;
}

function convertWithDedupe(): boolean {
  const now = Date.now();
  if (now - lastConvertAt < DEDUPE_MS) return false;
  lastConvertAt = now;
  const changed = convertCurrent();
  if (changed) hideFab();
  return changed;
}

/* -------------------------------------------------------------------------- */
/* Floating convert button                                                    */
/* -------------------------------------------------------------------------- */

const HOST_ID = 'keyboard-fixer-fab-host';
let fabHost: HTMLDivElement | null = null;
let fabButton: HTMLButtonElement | null = null;
let fabStyleReady: Promise<string> | null = null;
let updateTimer: number | null = null;

const FAB_CSS = `
.kf-fab {
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid var(--sa-line-control);
  border-radius: var(--sa-radius-control);
  background: var(--sa-surface);
  color: var(--sa-text);
  font-family: var(--sa-font);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.2;
  direction: rtl;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
  transition: border-color var(--sa-time-hover) var(--sa-ease), color var(--sa-time-hover) var(--sa-ease);
}
.kf-fab:hover {
  border-color: var(--sa-accent);
}
.kf-fab:focus-visible {
  outline: 2px solid var(--sa-focus);
  outline-offset: 2px;
}
.kf-fab svg {
  width: 18px;
  height: 18px;
  flex: none;
  color: var(--sa-accent-text);
}
`;

const LANGUAGES_ICON = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="m5 8 6 6" />
  <path d="m4 14 6-6 2-3" />
  <path d="M2 5h12" />
  <path d="M7 2h1" />
  <path d="m22 22-5-10-5 10" />
  <path d="M14 18h6" />
</svg>`;

/** Brand tokens and fonts from base.css, scoped to the shadow root. */
function loadFabStyle(): Promise<string> {
  if (fabStyleReady) return fabStyleReady;
  fabStyleReady = (async () => {
    try {
      const url = chrome.runtime.getURL('css/base.css');
      const response = await fetch(url);
      const css = await response.text();
      const fontsBase = chrome.runtime.getURL('fonts/');
      return (
        css
          // Shadow DOM needs the functional form: :host(:not(...)).
          .replace(/:root:not\(([^)]*)\)/g, ':host(:not($1))')
          .replace(/:root/g, ':host')
          .replace(/url\("\.\.\/fonts\//g, `url("${fontsBase}`)
          .replace(/url\('\.\.\/fonts\//g, `url('${fontsBase}`) + FAB_CSS
      );
    } catch {
      return FAB_CSS;
    }
  })();
  return fabStyleReady;
}

function ensureFab(): HTMLButtonElement {
  if (fabHost && fabButton) return fabButton;

  fabHost = document.createElement('div');
  fabHost.id = HOST_ID;
  fabHost.style.cssText =
    'all: initial; position: fixed; top: 0; left: 0; z-index: 2147483647; display: none;';
  const shadow = fabHost.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  shadow.appendChild(style);

  fabButton = document.createElement('button');
  fabButton.type = 'button';
  fabButton.className = 'kf-fab';
  fabButton.setAttribute('aria-label', 'تبدیل کیبورد');
  fabButton.title = 'تبدیل کیبورد';
  fabButton.innerHTML = LANGUAGES_ICON;

  // Keep the page selection when the button is pressed.
  fabButton.addEventListener('mousedown', (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  fabButton.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    lastConvertAt = Date.now();
    const changed = convertCurrent();
    if (changed) hideFab();
    lastConvertAt = Date.now();
  });

  shadow.appendChild(fabButton);
  void loadFabStyle().then((text) => {
    style.textContent = text;
  });
  (document.documentElement || document.body).appendChild(fabHost);
  return fabButton;
}

function hideFab(): void {
  if (fabHost) fabHost.style.display = 'none';
}

function placeFab(rect: DOMRect): void {
  const button = ensureFab();
  const host = fabHost;
  if (!host) return;
  host.style.display = 'block';

  const gap = 8;
  const pad = 6;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bw = button.offsetWidth || 36;
  const bh = button.offsetHeight || 36;

  let left = rect.left + rect.width / 2 - bw / 2;
  left = Math.max(pad, Math.min(left, vw - bw - pad));

  let top = rect.bottom + gap;
  if (top + bh > vh - pad) {
    const above = rect.top - gap - bh;
    top = above >= pad ? above : Math.max(pad, vh - bh - pad);
  }

  host.style.left = `${Math.round(left)}px`;
  host.style.top = `${Math.round(top)}px`;
}

function selectionView(): { convertible: boolean; rect: DOMRect | null } {
  const active = document.activeElement;
  if (isEditableField(active)) {
    const start = active.selectionStart ?? 0;
    const end = active.selectionEnd ?? 0;
    if (start === end) return { convertible: false, rect: null };
    const raw = active.value.slice(start, end);
    return {
      convertible: raw.length > 0 && convert(raw, mode).changed,
      rect: active.getBoundingClientRect(),
    };
  }

  const range = selectionRange();
  if (!range) return { convertible: false, rect: null };

  const raw = range.toString();
  if (!raw.trim() || !convert(raw, mode).changed) return { convertible: false, rect: null };

  let rect = range.getBoundingClientRect();
  if ((!rect || (rect.width === 0 && rect.height === 0)) && range.getClientRects().length > 0) {
    const rects = range.getClientRects();
    rect = rects[rects.length - 1] as DOMRect;
  }
  if (!rect || (rect.width === 0 && rect.height === 0)) return { convertible: false, rect: null };
  return { convertible: true, rect };
}

function scheduleFabUpdate(): void {
  if (updateTimer !== null) window.clearTimeout(updateTimer);
  updateTimer = window.setTimeout(() => {
    updateTimer = null;
    try {
      const view = selectionView();
      if (!view.convertible || !view.rect) {
        hideFab();
        return;
      }
      placeFab(view.rect);
    } catch {
      hideFab();
    }
  }, 10);
}

/* -------------------------------------------------------------------------- */
/* Events                                                                     */
/* -------------------------------------------------------------------------- */

// Default shortcut fallback inside the page. The browser command is handled
// by the service worker; the dedupe timer stops a double conversion when both
// fire for the same key press.
window.addEventListener(
  'keydown',
  (event) => {
    if (event.repeat) return;
    if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
    if (event.code !== 'KeyC' && event.key.toLowerCase() !== 'c') return;
    event.preventDefault();
    event.stopPropagation();
    convertWithDedupe();
  },
  true,
);

document.addEventListener('mouseup', (event) => {
  if (fabHost && event.composedPath().includes(fabHost)) return;
  scheduleFabUpdate();
}, true);

document.addEventListener('keyup', (event) => {
  if (event.key === 'Shift' || event.key.startsWith('Arrow')) scheduleFabUpdate();
}, true);

document.addEventListener('selectionchange', () => {
  const selection = window.getSelection();
  if (selection && selection.isCollapsed) hideFab();
});

document.addEventListener('mousedown', (event) => {
  if (fabHost && event.composedPath().includes(fabHost)) return;
  hideFab();
}, true);

window.addEventListener('scroll', hideFab, true);
window.addEventListener('resize', hideFab, true);

window.addEventListener(
  'keydown',
  (event) => {
    if (event.key === 'Escape') hideFab();
  },
  true,
);

window.addEventListener('blur', hideFab);

// The floating button must not open inside editable fields while typing.
document.addEventListener(
  'focusin',
  (event) => {
    if (isEditableTarget(event.target)) hideFab();
  },
  true,
);

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (typeof message !== 'object' || message === null) return false;
  const type = (message as { type?: string }).type;
  if (type === PING_MESSAGE) {
    sendResponse({ ok: true });
  } else if (type === CONVERT_MESSAGE) {
    sendResponse({ changed: convertWithDedupe() });
  }
  return false;
});
