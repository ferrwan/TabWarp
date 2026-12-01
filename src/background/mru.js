// MRU tab-id list, most recent first, kept in chrome.storage.session so it
// survives service-worker restarts.
//
// Every change is a read-modify-write on async storage. Two tab events close
// together (fast tab switching) would otherwise interleave and one would
// overwrite the other, so all updates run one at a time through this queue.
let queue = Promise.resolve();

async function load() {
  const { mru = [] } = await chrome.storage.session.get("mru");
  return mru;
}

// Apply fn(currentList) -> newList after all earlier updates have finished.
export function updateMru(fn) {
  const run = queue.then(async () => {
    const next = fn(await load());
    await chrome.storage.session.set({ mru: next });
  });
  // Keep the queue alive even if this update fails
  queue = run.catch((err) => console.error("MRU update failed:", err));
  return run;
}

// Read the list after all pending updates have been applied.
export async function readMru() {
  await queue;
  return load();
}

// Seed initial order from open tabs sorted by lastAccessed
export async function seedMru() {
  const tabs = await chrome.tabs.query({});
  tabs.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
  await updateMru(() => tabs.map((t) => t.id));
}
