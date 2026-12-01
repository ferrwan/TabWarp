// How many tabs to show when the search box is empty.
export const MAX_RECENT = 8;

// Tabs arrive in MRU order. Empty query -> the most recent few.
// Otherwise every space-separated word must appear in the title or URL.
export function filterTabs(tabs, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return tabs.slice(0, MAX_RECENT);

  return tabs.filter((t) => {
    // displayUrl is the decoded URL shown in the row, so what you see is searchable
    const haystack = `${t.title ?? ""} ${t.url ?? ""} ${t.displayUrl ?? ""}`.toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}
