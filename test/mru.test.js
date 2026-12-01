import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

// Fake chrome.storage.session whose get/set resolve after random delays,
// like the real async API, so unserialized read-modify-write can interleave.
let store;
const delay = () => new Promise((r) => setTimeout(r, Math.random() * 5));
globalThis.chrome = {
  storage: {
    session: {
      get: async (key) => {
        await delay();
        return { [key]: store[key] };
      },
      set: async (obj) => {
        await delay();
        Object.assign(store, structuredClone(obj));
      },
    },
  },
};

const { updateMru, readMru } = await import("../src/background/mru.js");

beforeEach(() => {
  store = { mru: [] };
});

test("concurrent updates are applied in order, none lost", async () => {
  // 30 tabs activated in quick succession, each moved to the front
  const ids = Array.from({ length: 30 }, (_, i) => i);
  await Promise.all(
    ids.map((id) => updateMru((mru) => [id, ...mru.filter((x) => x !== id)])),
  );
  assert.deepEqual(await readMru(), [...ids].reverse());
});

test("readMru waits for pending updates", async () => {
  updateMru(() => [1, 2, 3]);
  assert.deepEqual(await readMru(), [1, 2, 3]);
});

test("a failing update doesn't block later ones", async () => {
  await updateMru(() => {
    throw new Error("boom");
  }).catch(() => {});
  await updateMru(() => [7]);
  assert.deepEqual(await readMru(), [7]);
});
