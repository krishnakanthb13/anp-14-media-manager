import { CACHE_KEYS, CACHE_STALE_AFTER_MS } from "../constants.js";

export const CACHE_SCHEMA_VERSION = 1;

let inMemoryMediaCache = null;

/**
 * Read cached media items and metadata from memory or localStorage.
 * @param {string} [key=CACHE_KEYS.MEDIA_DATA]
 * @returns {{ items: Array, refreshedAt: string, noteCount?: number, failedCount?: number, degraded?: boolean }|null}
 */
export function loadMediaCache(key = CACHE_KEYS.MEDIA_DATA) {
  if (inMemoryMediaCache && key === CACHE_KEYS.MEDIA_DATA) {
    return inMemoryMediaCache;
  }
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      const raw = globalThis.localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        if (key === CACHE_KEYS.MEDIA_DATA) {
          inMemoryMediaCache = parsed;
        }
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[Media Cache] Failed to read localStorage:", err);
  }
  return null;
}

/**
 * Save media items and timestamp to both in-memory cache and localStorage.
 * On a localStorage quota failure, retries once with a trimmed payload
 * (dropping `tagsList`/`noteUrl`) and flags `degraded: true`.
 * @param {Array} items
 * @param {string} [refreshedAt]
 * @param {object} [meta={}]
 * @param {string} [key=CACHE_KEYS.MEDIA_DATA]
 * @returns {{ items: Array, refreshedAt: string, noteCount: number, failedCount: number, degraded?: boolean }}
 */
export function saveMediaCache(
  items,
  refreshedAt = new Date().toISOString(),
  meta = {},
  key = CACHE_KEYS.MEDIA_DATA
) {
  const payload = {
    schemaVersion: CACHE_SCHEMA_VERSION,
    items: Array.isArray(items) ? items : [],
    refreshedAt,
    noteCount: Number.isFinite(meta.noteCount) ? meta.noteCount : 0,
    failedCount: Number.isFinite(meta.failedCount) ? meta.failedCount : 0,
  };
  if (key === CACHE_KEYS.MEDIA_DATA) {
    inMemoryMediaCache = payload;
  }
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.setItem(key, JSON.stringify(payload));
    }
  } catch (err) {
    const isQuota =
      err &&
      (err.name === "QuotaExceededError" ||
        err.code === 22 ||
        err.code === 1014);
    if (isQuota) {
      try {
        const trimmed = payload.items.map((it) => {
          const slim = { ...it };
          delete slim.tagsList;
          delete slim.noteUrl;
          return slim;
        });
        globalThis.localStorage.setItem(
          key,
          JSON.stringify({ ...payload, items: trimmed, degraded: true })
        );
        payload.degraded = true;
      } catch (retryErr) {
        console.warn(
          "[Media Cache] Cache exceeds localStorage quota; keeping in-memory only:",
          retryErr
        );
        payload.degraded = true;
      }
    } else {
      console.warn("[Media Cache] Failed to write localStorage:", err);
    }
  }
  return payload;
}

/**
 * Clear in-memory and persistent media cache.
 * @param {string} [key=CACHE_KEYS.MEDIA_DATA]
 */
export function clearMediaCache(key = CACHE_KEYS.MEDIA_DATA) {
  if (key === CACHE_KEYS.MEDIA_DATA) {
    inMemoryMediaCache = null;
  }
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.removeItem(key);
    }
  } catch (err) {
    console.warn("[Media Cache] Failed to clear localStorage:", err);
  }
}

function normalizeTagFilter(value) {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? [value]
      : [];
  const tags = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    for (const part of item.split(",").map((s) => s.trim()).filter(Boolean)) {
      if (!tags.includes(part)) tags.push(part);
    }
  }
  return tags;
}

function tagListMatches(itemTags, targetTag) {
  return itemTags.some((t) => t === targetTag || t.startsWith(`${targetTag}/`));
}

/**
 * Groups cached media items by note UUID after applying OR/AND tag filters.
 * Returns `null` when no usable (non-degraded) cache exists.
 * @param {string|string[]|undefined} tagNamesOr
 * @param {string|string[]|undefined} tagNamesAnd
 * @returns {Array<{ uuid: string, name: string, tags: Array<string>, created: string, updated: string, attachments: Array, images: Array, videos: Array, links: Array }>|null}
 */
export function groupCachedMediaByNote(
  tagNamesOr,
  tagNamesAnd,
  options = {}
) {
  const cached = loadMediaCache();
  if (!cached || !Array.isArray(cached.items) || cached.items.length === 0) {
    return null;
  }
  if (cached.degraded) return null;
  if (cached.schemaVersion !== CACHE_SCHEMA_VERSION) return null;

  const maxAgeMs = Number.isFinite(options.maxAgeMs)
    ? options.maxAgeMs
    : CACHE_STALE_AFTER_MS;
  if (maxAgeMs > 0 && cached.refreshedAt) {
    const refreshed = new Date(cached.refreshedAt).getTime();
    if (Number.isFinite(refreshed) && Date.now() - refreshed > maxAgeMs) {
      return null;
    }
  }

  const tagsOr = normalizeTagFilter(tagNamesOr);
  const tagsAnd = normalizeTagFilter(tagNamesAnd);
  const byNote = new Map();

  for (const item of cached.items) {
    const itemTags = Array.isArray(item?.tagsList) ? item.tagsList : [];
    if (tagsOr.length > 0 && !tagsOr.some((t) => tagListMatches(itemTags, t))) {
      continue;
    }
    if (tagsAnd.length > 0 && !tagsAnd.every((t) => tagListMatches(itemTags, t))) {
      continue;
    }
    const uuid = String(item?.noteUuid || "");
    if (!uuid) continue;
    let bucket = byNote.get(uuid);
    if (!bucket) {
      bucket = {
        uuid,
        name: String(item.noteName || "Untitled Note"),
        tags: itemTags,
        created: String(item.created || ""),
        updated: String(item.updated || ""),
        attachments: [],
        images: [],
        videos: [],
        links: [],
      };
      byNote.set(uuid, bucket);
    }
    if (item.type === "Attachment") {
      bucket.attachments.push({
        name: item.name,
        uuid: item.uuid,
        ...(item.mime ? { type: item.mime } : {}),
      });
    } else if (item.type === "Image") {
      bucket.images.push({ src: item.url });
    } else if (item.type === "Video") {
      bucket.videos.push({
        name: item.name,
        url: item.url,
        format: item.format || "",
      });
    } else if (item.type === "Link") {
      bucket.links.push({ name: item.name, url: item.url });
    }
  }

  return [...byNote.values()].sort((a, b) =>
    a.name.toUpperCase().localeCompare(b.name.toUpperCase())
  );
}
