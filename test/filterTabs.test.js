import { test } from "node:test";
import assert from "node:assert/strict";
import { filterTabs, MAX_RECENT } from "../src/shared/filterTabs.js";

const tabs = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  title: `Tab ${i}`,
  url: `https://example${i}.com/page`,
}));
tabs[3] = { id: 3, title: "Pull requests · GitHub", url: "https://github.com/pulls" };
tabs[10] = { id: 10, title: "Inbox", url: "https://mail.google.com/mail" };

test("empty query returns the most recent tabs only", () => {
  assert.equal(MAX_RECENT, 8);
  assert.deepEqual(filterTabs(tabs, "").map((t) => t.id), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(filterTabs(tabs, "   ").map((t) => t.id), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test("query searches beyond the recent limit", () => {
  assert.deepEqual(filterTabs(tabs, "inbox").map((t) => t.id), [10]);
});

test("matching is case-insensitive and covers the URL", () => {
  assert.deepEqual(filterTabs(tabs, "GITHUB").map((t) => t.id), [3]);
  assert.deepEqual(filterTabs(tabs, "mail.google").map((t) => t.id), [10]);
});

test("every word must match, in any order", () => {
  assert.deepEqual(filterTabs(tabs, "git pull").map((t) => t.id), [3]);
  assert.deepEqual(filterTabs(tabs, "pull inbox"), []);
});

test("keeps MRU order and tolerates missing title or url", () => {
  const sparse = [{ id: 1, url: "https://a.com" }, { id: 2, title: "a tab" }, { id: 3 }];
  assert.deepEqual(filterTabs(sparse, "a").map((t) => t.id), [1, 2]);
});

test("matches the decoded URL shown in the row", () => {
  const wiki = [
    {
      id: 1,
      title: "Wikipedia",
      url: "https://vi.wikipedia.org/wiki/H%C3%A0_N%E1%BB%99i",
      displayUrl: "vi.wikipedia.org/wiki/Hà_Nội",
    },
  ];
  assert.deepEqual(filterTabs(wiki, "hà nội").map((t) => t.id), [1]);
});
