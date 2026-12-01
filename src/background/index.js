import { updateMru, readMru, seedMru } from "./mru.js";
import { getCachedFaviconDataUrl } from "./favicon.js";
import {
  ACTION_CYCLE,
  ACTION_GET_TABS,
  ACTION_SWITCH_TAB,
  COMMAND_CYCLE,
} from "../shared/messages.js";

chrome.runtime.onInstalled.addListener(seedMru);
chrome.runtime.onStartup.addListener(seedMru);

// Move newly focused tab to the top of the MRU stack
chrome.tabs.onActivated.addListener(({ tabId }) =>
  updateMru((mru) => [tabId, ...mru.filter((id) => id !== tabId)]),
);

// Clean up closed tabs
chrome.tabs.onRemoved.addListener((tabId) =>
  updateMru((mru) => mru.filter((id) => id !== tabId)),
);

function isRestrictedUrl(url) {
  if (!url) return true;
  return (
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith("view-source:") ||
    url.startsWith("https://chromewebstore.google.com/") ||
    url.startsWith("https://chrome.google.com/webstore")
  );
}

// All open tabs, most recently used first, with favicons as data URLs.
// The UI shows only the most recent few when the search box is empty.
async function buildTabList() {
  const mru = await readMru();
  const allTabs = await chrome.tabs.query({});
  const tabMap = new Map(allTabs.map((t) => [t.id, t]));

  const mruIds = new Set(mru);
  const searchableTabs = [
    ...mru.map((id) => tabMap.get(id)).filter(Boolean),
    // Tabs never activated (e.g. opened in the background) aren't in the MRU list yet
    ...allTabs
      .filter((t) => !mruIds.has(t.id))
      .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0)),
  ];

  return Promise.all(
    searchableTabs.map(async (t) => ({
      id: t.id,
      windowId: t.windowId,
      title: t.title || t.url,
      url: t.url,
      favIconUrl: await getCachedFaviconDataUrl(t.url),
    })),
  );
}

// Fallback for pages where content scripts can't run (chrome://, web store...).
// The popup fetches a fresh tab list itself when it opens (ACTION_GET_TABS).
async function showPopup() {
  const open = await chrome.runtime.getContexts({ contextTypes: ["POPUP"] });
  if (open.length) {
    // Already open: advance its highlight, like Alt+Q in the overlay
    await chrome.runtime.sendMessage({ action: ACTION_CYCLE }).catch(() => {});
    return;
  }
  try {
    await chrome.action.openPopup();
  } catch (err) {
    console.warn("Popup fallback unavailable:", err);
  }
}

// Handle hotkey trigger
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== COMMAND_CYCLE) return;

  const [activeTab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!activeTab?.id) return;

  if (isRestrictedUrl(activeTab.url)) {
    await showPopup();
    return;
  }

  const payload = { action: ACTION_CYCLE, tabs: await buildTabList() };

  try {
    await chrome.tabs.sendMessage(activeTab.id, payload);
  } catch {
    try {
      // Inject content script on-demand if tab was open prior to extension load
      await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        files: ["content.js"],
      });
      await chrome.tabs.sendMessage(activeTab.id, payload);
    } catch {
      await showPopup();
    }
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  // Overlay picked a tab
  if (msg.action === ACTION_SWITCH_TAB && msg.tabId) {
    chrome.windows.update(msg.windowId, { focused: true });
    chrome.tabs.update(msg.tabId, { active: true });
  }
  // Popup opened and wants the current list
  if (msg.action === ACTION_GET_TABS) {
    buildTabList().then(sendResponse);
    return true; // keep the channel open for the async response
  }
});
