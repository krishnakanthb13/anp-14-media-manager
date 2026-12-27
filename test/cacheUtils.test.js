import { jest } from "@jest/globals";
import {
  clearMediaCache,
  loadMediaCache,
  saveMediaCache,
} from "../lib/utils/cacheUtils.js";
import { CACHE_KEYS } from "../lib/constants.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
    removeItem: (k) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe("cacheUtils", () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage"
  );
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    Object.defineProperty(globalThis, "localStorage", {
      value: storage,
      configurable: true,
      writable: true,
    });
    clearMediaCache();
  });

  afterAll(() => {
    if (originalDescriptor) {
      Object.defineProperty(globalThis, "localStorage", originalDescriptor);
    } else {
      delete globalThis.localStorage;
    }
  });

  it("saves and loads media items with timestamp and metadata", () => {
    const items = [
      { name: "file.pdf", type: "Attachment", url: "attachment://1" },
    ];
    const saved = saveMediaCache(items, "2026-12-27T10:00:00.000Z", {
      noteCount: 5,
      failedCount: 1,
    });
    expect(saved.degraded).toBeUndefined();
    const loaded = loadMediaCache();
    expect(loaded.items).toEqual(items);
    expect(loaded.refreshedAt).toBe("2026-12-27T10:00:00.000Z");
    expect(loaded.noteCount).toBe(5);
    expect(loaded.failedCount).toBe(1);
  });

  it("clears both in-memory and localStorage cache", () => {
    saveMediaCache([
      {
        name: "a.png",
        type: "Image",
        url: "https://images.amplenote.com/a.png",
      },
    ]);
    clearMediaCache();
    expect(storage.getItem(CACHE_KEYS.MEDIA_DATA)).toBeNull();
    expect(loadMediaCache()).toBeNull();
  });

  it("falls back to trimmed payload on QuotaExceededError", () => {
    const err = new Error("quota");
    err.name = "QuotaExceededError";
    const origSet = storage.setItem.bind(storage);
    let callCount = 0;
    storage.setItem = jest.fn((k, v) => {
      callCount += 1;
      if (callCount === 1) throw err;
      origSet(k, v);
    });

    const saved = saveMediaCache([
      {
        name: "a.png",
        type: "Image",
        url: "https://images.amplenote.com/a.png",
        tagsList: ["work"],
        noteUrl: "https://www.amplenote.com/notes/1",
      },
    ]);
    expect(saved.degraded).toBe(true);
    const stored = JSON.parse(storage.getItem(CACHE_KEYS.MEDIA_DATA));
    expect(stored.degraded).toBe(true);
    expect(stored.items[0].tagsList).toBeUndefined();
    expect(stored.items[0].noteUrl).toBeUndefined();
  });
});
