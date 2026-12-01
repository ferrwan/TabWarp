import { useCallback, useMemo, useRef, useState } from "react";
import { filterTabs } from "./filterTabs.js";
import { keyAction } from "./keyAction.js";
import { displayUrl } from "./displayUrl.js";

// Default highlight: with no query, the previous tab (index 1) like OS Alt+Tab;
// with a query, the best (first) match.
const initialIndex = (query, tabCount) =>
  query.trim() ? 0 : tabCount > 1 ? 1 : 0;

// Search + selection state shared by the in-page overlay and the popup.
export function useSwitcher({ onCommit, onCancel }) {
  const [tabs, setTabs] = useState([]);
  const [query, setQueryState] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const visible = useMemo(() => filterTabs(tabs, query), [tabs, query]);

  // Latest values for callbacks that are registered once
  const latest = useRef(null);
  latest.current = { tabs, visible, selectedIndex, onCommit, onCancel };

  const open = useCallback((nextTabs) => {
    // rank = position in MRU order; 0 is the current tab.
    // displayUrl = label under the title, computed once here rather than per render.
    setTabs(nextTabs.map((t, rank) => ({ ...t, rank, displayUrl: displayUrl(t.url) })));
    setQueryState("");
    setSelectedIndex(initialIndex("", nextTabs.length));
  }, []);

  const setQuery = useCallback((q) => {
    setQueryState(q);
    setSelectedIndex(initialIndex(q, latest.current.tabs.length));
  }, []);

  const move = useCallback((delta) => {
    setSelectedIndex((i) => {
      const n = latest.current.visible.length;
      return n ? (i + delta + n) % n : 0;
    });
  }, []);

  const commitAt = useCallback((index) => {
    const tab = latest.current.visible[index];
    if (tab) latest.current.onCommit(tab);
  }, []);

  // Accepts a React or native keyboard event. Returns true if the key was handled.
  const onKeyDown = useCallback(
    (e) => {
      const action = keyAction(e.nativeEvent ?? e);
      if (!action) return false;

      e.preventDefault();
      if (action === "next") move(1);
      else if (action === "prev") move(-1);
      else if (action === "commit") commitAt(latest.current.selectedIndex);
      else if (action === "cancel") latest.current.onCancel();
      return true;
    },
    [move, commitAt],
  );

  return {
    visible,
    query,
    setQuery,
    selectedIndex,
    setSelectedIndex,
    open,
    move,
    commitAt,
    onKeyDown,
  };
}
