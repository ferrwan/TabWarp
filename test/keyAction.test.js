import { test } from "node:test";
import assert from "node:assert/strict";
import { keyAction } from "../src/shared/keyAction.js";

test("maps navigation keys to actions", () => {
  assert.equal(keyAction({ key: "ArrowDown" }), "next");
  assert.equal(keyAction({ key: "ArrowUp" }), "prev");
  assert.equal(keyAction({ key: "Tab" }), "next");
  assert.equal(keyAction({ key: "Tab", shiftKey: true }), "prev");
  assert.equal(keyAction({ key: "Enter" }), "commit");
  assert.equal(keyAction({ key: "Escape" }), "cancel");
});

test("ignores ordinary typing keys", () => {
  for (const key of ["a", "Q", " ", "Backspace", "ArrowLeft", "Alt"]) {
    assert.equal(keyAction({ key }), null, key);
  }
});

test("leaves keys to the IME while it is composing", () => {
  assert.equal(keyAction({ key: "Enter", isComposing: true }), null);
  assert.equal(keyAction({ key: "Escape", isComposing: true }), null);
  assert.equal(keyAction({ key: "ArrowDown", keyCode: 229 }), null);
});
