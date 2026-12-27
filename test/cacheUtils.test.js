import { jest } from "@jest/globals";
import {
  clearMediaCache,
  groupCachedMediaByNote,
  loadMediaCache,
  saveMediaCache,
} from "../lib/utils/cacheUtils.js";
import { CACHE_KEYS, CACHE_STALE_AFTER_MS } from "../lib/constants.js";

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

  it("writes a schema version and preserves raw timestamp strings", () => {
    const saved = saveMediaCache(
      [
        {
          noteUuid: "n1",
          noteName: "Note",
          type: "Link",
          name: "Site",
          url: "https://example.com",
          tagsList: ["work"],
          created: "2026-01-15T10:30:00Z",
          updated: "2026-01-16T10:30:00Z",
        },
      ],
      new Date().toISOString(),
      { noteCount: 1 }
    );
    expect(saved.schemaVersion).toBe(1);
    const grouped = groupCachedMediaByNote("", "");
    expect(grouped).toHaveLength(1);
    expect(grouped[0].created).toBe("2026-01-15T10:30:00Z");
  });

  it("ignores stale caches for legacy report/list/download consumers", () => {
    const staleIso = new Date(Date.now() - CACHE_STALE_AFTER_MS - 1000).toISOString();
    saveMediaCache(
      [
        {
          noteUuid: "n1",
          noteName: "Note",
          type: "Link",
          name: "Site",
          url: "https://example.com",
          tagsList: ["work"],
        },
      ],
      staleIso,
      { noteCount: 1 }
    );
    expect(groupCachedMediaByNote("", "")).toBeNull();
    expect(groupCachedMediaByNote("", "", { maxAgeMs: 0 })).toHaveLength(1);
  });

  it("ignores cached payloads with missing or mismatched schemaVersion", () => {
    storage.setItem(
      CACHE_KEYS.MEDIA_DATA,
      JSON.stringify({
        items: [
          {
            noteUuid: "n1",
            noteName: "Legacy",
            type: "Image",
            url: "https://images.amplenote.com/a.png",
            tagsList: ["work"],
          },
        ],
        refreshedAt: new Date().toISOString(),
        noteCount: 1,
      })
    );
    expect(groupCachedMediaByNote("", "")).toBeNull();

    clearMediaCache();
    storage.setItem(
      CACHE_KEYS.MEDIA_DATA,
      JSON.stringify({
        schemaVersion: 999,
        items: [
          {
            noteUuid: "n1",
            noteName: "Future",
            type: "Image",
            url: "https://images.amplenote.com/a.png",
            tagsList: ["work"],
          },
        ],
        refreshedAt: new Date().toISOString(),
        noteCount: 1,
      })
    );
    expect(groupCachedMediaByNote("", "")).toBeNull();
  });
});
