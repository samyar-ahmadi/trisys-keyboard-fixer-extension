/**
 * Service worker: context menu item and keyboard command.
 * Both send the same message to the active tab's content script.
 * If the tab was open before the extension was installed or reloaded, the
 * content script is injected first.
 */

const MENU_ID = 'kf-convert-selection';
const COMMAND_ID = 'convert-selection';
const CONVERT_MESSAGE = 'keyboard-fixer:convert-selection';

function ensureMenu(): void {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'تبدیل کیبورد',
      contexts: ['selection'],
    });
  });
}

chrome.runtime.onInstalled.addListener(ensureMenu);
chrome.runtime.onStartup.addListener(ensureMenu);

async function sendConvertToTab(tabId: number): Promise<void> {
  try {
    await chrome.tabs.sendMessage(tabId, { type: CONVERT_MESSAGE });
    return;
  } catch {
    // No content script in this tab yet. Try to inject it below.
  }

  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
    await chrome.tabs.sendMessage(tabId, { type: CONVERT_MESSAGE });
  } catch {
    // The page does not allow content scripts (for example chrome:// pages).
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || tab?.id == null) return;
  void sendConvertToTab(tab.id);
});

chrome.commands.onCommand.addListener((command) => {
  if (command !== COMMAND_ID) return;
  void (async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id != null) await sendConvertToTab(tab.id);
  })();
});
