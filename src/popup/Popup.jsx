import { useEffect, useRef } from "react";
import SwitcherView from "../shared/SwitcherView.jsx";
import { useSwitcher } from "../shared/useSwitcher.js";
import { ACTION_CYCLE, ACTION_GET_TABS } from "../shared/messages.js";

// Fallback UI for pages where content scripts can't run (chrome://, web store...),
// also shown when the toolbar icon is clicked. It asks the background worker
// for a fresh tab list every time it opens, so it never shows stale tabs.
export default function Popup() {
  const switcher = useSwitcher({
    onCommit: async (tab) => {
      try {
        await chrome.windows.update(tab.windowId, { focused: true });
        await chrome.tabs.update(tab.id, { active: true });
      } catch (err) {
        // Tab or window closed while the popup was open
        console.warn("Could not switch tab:", err);
      }
      window.close();
    },
    onCancel: () => window.close(),
  });
  const { open, move } = switcher;
  const loaded = useRef(false);

  useEffect(() => {
    window.focus();
    chrome.runtime.sendMessage({ action: ACTION_GET_TABS }).then((tabs) => {
      if (tabs?.length) {
        open(tabs);
        loaded.current = true;
      }
    });

    // Background sends ACTION_CYCLE when Alt+Q is pressed while we're open
    const onMessage = (msg) => {
      if (msg.action === ACTION_CYCLE && loaded.current) move(1);
    };
    chrome.runtime.onMessage.addListener(onMessage);
    return () => chrome.runtime.onMessage.removeListener(onMessage);
  }, [open, move]);

  return <SwitcherView switcher={switcher} />;
}
