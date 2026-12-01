import { test } from "node:test";
import assert from "node:assert/strict";
import { displayUrl } from "../src/shared/displayUrl.js";

test("web pages keep path, query and hash, without scheme or www.", () => {
  assert.equal(
    displayUrl("https://www.github.com/org/repo/pulls?state=open#top"),
    "github.com/org/repo/pulls?state=open#top",
  );
  assert.equal(displayUrl("http://localhost:5173/app#/route"), "localhost:5173/app#/route");
});

test("same host, different paths stay distinguishable", () => {
  assert.notEqual(
    displayUrl("https://github.com/org/repo-a/pulls"),
    displayUrl("https://github.com/org/repo-b/pulls"),
  );
});

test("bare root drops the trailing slash", () => {
  assert.equal(displayUrl("https://example.com/"), "example.com");
  assert.equal(displayUrl("https://example.com/?q=1"), "example.com/?q=1");
});

test("percent-encoded text is decoded for reading", () => {
  assert.equal(
    displayUrl("https://vi.wikipedia.org/wiki/H%C3%A0_N%E1%BB%99i"),
    "vi.wikipedia.org/wiki/Hà_Nội",
  );
  // Malformed encoding is shown as-is rather than failing
  assert.equal(displayUrl("https://x.com/%E0%A4%A"), "x.com/%E0%A4%A");
});

test("non-web pages show their full URL", () => {
  assert.equal(displayUrl("chrome://extensions/?id=abc"), "chrome://extensions/?id=abc");
  assert.equal(displayUrl("file:///Users/me/report.pdf"), "file:///Users/me/report.pdf");
  assert.equal(
    displayUrl("chrome-extension://abcdef/popup.html"),
    "chrome-extension://abcdef/popup.html",
  );
  assert.equal(displayUrl("about:blank"), "about:blank");
});

test("no label for data/blob URLs or missing/invalid input", () => {
  assert.equal(displayUrl("data:text/html,hi"), "");
  assert.equal(displayUrl("blob:https://x.com/123"), "");
  assert.equal(displayUrl(""), "");
  assert.equal(displayUrl(undefined), "");
  assert.equal(displayUrl("not a url"), "");
});
