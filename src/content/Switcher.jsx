import { useCallback, useEffect, useRef, useState } from "react";
import SwitcherView from "../shared/SwitcherView.jsx";
import { useSwitcher } from "../shared/useSwitcher.js";
import { ACTION_CYCLE, ACTION_SWITCH_TAB } from "../shared/messages.js";

export default function Switcher() {
  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;
  // Page element that had focus before we opened, restored on close
  const prevFocus = useRef(null);

  const close = useCallback(() => {
    setIsOpen(false);
    const el = prevFocus.current;
    prevFocus.current = null;
    if (el?.isConnected) el.focus?.({ preventScroll: true });
  }, []);

  const switcher = useSwitcher({
    onCommit: (tab) => {
      close();
      chrome.runtime.sendMessage({
        action: ACTION_SWITCH_TAB,
        tabId: tab.id,
        windowId: tab.windowId,
      });
    },
    onCancel: close,
  });
  const { open, move, onKeyDown } = switcher;

  // Navigation keys (Esc, Enter, arrows, Tab) are handled here, at the very
  // first stop of the event (window, capture phase), registered as soon as the
  // content script loads. If we waited for the event to reach the search box,
  // page scripts or other extensions listening for Escape/arrows could swallow
  // it first. Stopping it here also hides those keys from the page while open.
  // Typed text is left alone and still reaches the search box.
  useEffect(() => {
    const onWindowKeyDown = (e) => {
      if (isOpenRef.current && onKeyDown(e)) e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", onWindowKeyDown, true);
    return () => window.removeEventListener("keydown", onWindowKeyDown, true);
  }, [onKeyDown]);

  // Alt+Q from the background worker: open, or move the highlight if already open
  useEffect(() => {
    const onMessage = (msg) => {
      if (msg.action !== ACTION_CYCLE || !msg.tabs?.length) return;
      if (isOpenRef.current) {
        move(1);
        return;
      }
      prevFocus.current = document.activeElement;
      open(msg.tabs);
      setIsOpen(true);
    };
    chrome.runtime.onMessage.addListener(onMessage);
    return () => chrome.runtime.onMessage.removeListener(onMessage);
  }, [open, move]);

  if (!isOpen) return null;

  return (
    <div
      className="backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="panel">
        <SwitcherView switcher={switcher} />
      </div>
    </div>
  );
}
