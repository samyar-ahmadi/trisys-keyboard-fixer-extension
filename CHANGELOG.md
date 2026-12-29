# Changelog

## v0.2.2 · دی ۱۴۰۵ / Dec 2026

- The floating button is now icon only (36px); the accessible label «تبدیل کیبورد» stays for screen readers.

## v0.2.1 · دی ۱۴۰۵ / Dec 2026

- Chrome rejects `Alt+Shift+C` as a browser command (the command stays empty). The options page now shows the real default shortcut and explains that it works inside pages.
- The popup now shows whether the extension is active in the current tab, so a stale tab is easy to find.

## v0.2.0 · دی ۱۴۰۵ / Dec 2026

- Added a floating «تبدیل» button next to a text selection. It works for page text, contenteditable editors (for example Claude) and inputs.
- Added an in-page `Alt+Shift+C` listener so the shortcut works even when the browser command is not assigned or conflicts with the OS language switch.
- The service worker now injects the content script into tabs that were open before the extension was loaded or reloaded.
- Field conversion now sends a proper `input` event and resets the React value tracker, so controlled inputs update.
- Contenteditable conversion focuses the editor before inserting text.

## v0.1.0 · دی ۱۴۰۵ / Dec 2026

- Added the shared core package (`packages/keyboard-core`): Windows Persian (Standard) key map (ISIRI 9147), direction detection by character ratio, and pure conversion functions.
- Added the Chrome extension (Manifest V3): content script, service worker, popup and options page.
- Shortcut `Alt+Shift+C` and the right-click menu «تبدیل کیبورد» convert the selection, focused input, textarea or contenteditable element.
- Settings are stored with `chrome.storage.sync`: conversion mode (auto or fixed direction) and theme (system, light, dark).
- Added Vitest tests for conversion, round trips, detection and modes.
