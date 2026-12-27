import {
  createReportNote,
  getAttachmentURLByUUID,
  isValidUuid,
  logAuditEntry,
  navigateToNote,
  openFullScreenViewer,
  sanitizeDownloadFilename,
  saveRemoteUrlViaHost,
  scanNotesMedia,
  setPluginStatus,
} from "../api/index.js";
import {
  cleanDisplayText,
  clearMediaCache,
  getCurrentDateTime,
  loadMediaCache,
  saveMediaCache,
} from "../utils/index.js";
import { REPORT_TAG } from "../constants.js";
import { buildMediaViewerHtml } from "../ui/mediaViewerBuilder.js";

const normalizeTagArg = (value) =>
  Array.isArray(value)
    ? value.filter((item) => typeof item === "string").join(",")
    : typeof value === "string"
      ? value
      : "";

/**
 * Open the interactive Media Manager in Amplenote's Full Screen embed viewer
 * and log an audit entry.
 * @param {object} app
 * @param {object} [options={}]
 * @returns {Promise<void>}
 */
export async function openMediaViewerFullScreen(app, options = {}) {
  setPluginStatus(
    app,
    "Loading Media Manager… This may take time based on your system speed and number of notes."
  );
  try {
    try {
      await openFullScreenViewer(app, options);
    } catch (err) {
      console.error("[Media Manager] Failed to open Full Screen Viewer:", err);
      await app.alert(
        `Failed to open Media Manager Full Screen Viewer: ${err?.message || err}`
      );
      return;
    }

    try {
      const { YYMMDD, HHMMSS } = getCurrentDateTime();
      const scope = options.noteUuid
        ? `Single Note (${options.noteUuid})`
        : "All Notes (Cached)";
      await logAuditEntry(
        app,
        `\n- **Media Manager Option:** Full Screen Viewer, **Scope:** ${scope}, **At:** ${YYMMDD}_${HHMMSS}.\n`
      );
    } catch (err) {
      console.error("[Media Manager] Viewer opened but audit logging failed:", err);
    }
  } finally {
    setPluginStatus(app, "");
  }
}

/**
 * Handler for `renderEmbed`.
 * Loads instantly from memory/localStorage cache when opening the full viewer,
 * or scans scoped notes when `noteUuid`/tags are provided.
 * @param {object} app
 * @param {object} [args={}]
 * @returns {Promise<string>}
 */
export async function renderMediaEmbed(app, args = {}) {
  const noteUuid = typeof args?.noteUuid === "string" ? args.noteUuid.trim() : "";
  const tagNamesOr = normalizeTagArg(args?.tagNamesOr);
  const tagNamesAnd = normalizeTagArg(args?.tagNamesAnd);
  const isScoped = Boolean(noteUuid || tagNamesOr || tagNamesAnd);
  const scope = { noteUuid, tagNamesOr, tagNamesAnd };

  if (noteUuid && !isValidUuid(noteUuid, { allowLocal: true })) {
    return buildMediaViewerHtml([], {
      isEmbed: true,
      title: "Amplenote Media Manager",
      loadMode: "error",
      scanError: "Invalid note UUID.",
      scoped: true,
      scope,
    });
  }

  let items = [];
  let refreshedAt = "";
  let noteCount = 0;
  let failedCount = 0;
  let title = "Amplenote Media Manager";
  let loadMode = "scan";
  let scanError = "";
  let cacheDegraded = false;

  if (!isScoped && !args?.refresh) {
    const cached = loadMediaCache();
    if (cached && Array.isArray(cached.items)) {
      return buildMediaViewerHtml(cached.items, {
        refreshedAt: cached.refreshedAt || "",
        isEmbed: true,
        title,
        loadMode: "cache",
        noteCount: cached.noteCount || 0,
        failedCount: cached.failedCount || 0,
        cacheDegraded: Boolean(cached.degraded),
        scope,
      });
    }
  }

  setPluginStatus(
    app,
    "Scanning notes for attachments, images, videos, and links…"
  );
  try {
    const scanResult = await scanNotesMedia(app, {
      noteUuid,
      tagNamesOr,
      tagNamesAnd,
    });
    items = scanResult.items;
    noteCount = scanResult.noteCount || 0;
    failedCount = scanResult.failedCount || 0;
    refreshedAt = new Date().toISOString();
    if (!isScoped) {
      const saved = saveMediaCache(items, refreshedAt, {
        noteCount,
        failedCount,
      });
      cacheDegraded = Boolean(saved.degraded);
    } else if (noteUuid) {
      title = "Note Media Viewer";
    } else {
      title = "Tag Media Viewer";
    }
  } catch (err) {
    console.error("[Media Manager] renderEmbed scan failed:", err);
    scanError = err?.message || String(err);
    const fallback = loadMediaCache();
    if (fallback && Array.isArray(fallback.items) && fallback.items.length) {
      items = fallback.items;
      refreshedAt = fallback.refreshedAt || "";
      noteCount = fallback.noteCount || 0;
      failedCount = fallback.failedCount || 0;
      loadMode = "cache";
      scanError = "";
      cacheDegraded = Boolean(fallback.degraded);
    } else {
      loadMode = "error";
    }
  } finally {
    setPluginStatus(app, "");
  }

  return buildMediaViewerHtml(items, {
    refreshedAt,
    isEmbed: true,
    title,
    loadMode,
    noteCount,
    failedCount,
    scanError,
    scoped: isScoped,
    scope,
    cacheDegraded,
  });
}

/**
 * Handler for `onEmbedCall` RPCs sent from the interactive Media Manager UI.
 * @param {object} app
 * @param {string} action
 * @param {*} payload
 * @returns {Promise<*>}
 */
export async function handleMediaEmbedCall(app, action, payload) {
  if (action === "refresh") {
    const payloadObj =
      payload && typeof payload === "object" ? payload : {};
    const noteUuid =
      typeof payloadObj.noteUuid === "string"
        ? payloadObj.noteUuid.trim()
        : "";
    const tagNamesOr = normalizeTagArg(payloadObj.tagNamesOr);
    const tagNamesAnd = normalizeTagArg(payloadObj.tagNamesAnd);
    if (noteUuid && !isValidUuid(noteUuid, { allowLocal: true })) {
      return { ok: false, reason: "Invalid note UUID." };
    }
    const scoped = Boolean(noteUuid || tagNamesOr || tagNamesAnd);

    const startMs = Date.now();
    setPluginStatus(
      app,
      "Refreshing media cache… This may take time based on your system speed and number of notes."
    );
    try {
      const { items, noteCount, failedCount } = scoped
        ? await scanNotesMedia(app, { noteUuid, tagNamesOr, tagNamesAnd })
        : await scanNotesMedia(app);
      const refreshedAt = new Date().toISOString();
      const durationMs = Math.max(0, Date.now() - startMs);
      const saved = scoped
        ? null
        : saveMediaCache(items, refreshedAt, {
            noteCount,
            failedCount,
          });
      return {
        items,
        refreshedAt,
        noteCount,
        failedCount: failedCount || 0,
        durationMs,
        scoped,
        cacheDegraded: Boolean(saved?.degraded),
      };
    } finally {
      setPluginStatus(app, "");
    }
  }

  if (action === "clearCache") {
    clearMediaCache();
    return { ok: true };
  }

  if (action === "openNote" && typeof payload === "string" && payload) {
    if (!isValidUuid(payload, { allowLocal: true })) {
      return { ok: false, reason: "Invalid note UUID." };
    }
    await navigateToNote(app, payload);
    return { ok: true };
  }

  if (action === "getAttachmentUrl" && typeof payload === "string" && payload) {
    if (!isValidUuid(payload, { allowLocal: false })) {
      throw new Error("Invalid attachment UUID.");
    }
    const url = await getAttachmentURLByUUID(app, payload);
    return { url };
  }

  if (action === "downloadMedia" && payload && typeof payload === "object") {
    const type = String(payload.type || "");
    const uuid = typeof payload.uuid === "string" ? payload.uuid : "";
    const rawUrl = typeof payload.url === "string" ? payload.url : "";
    const filename = String(payload.name || "media");

    setPluginStatus(app, `Downloading ${filename}…`);
    try {
      let targetUrl = rawUrl;
      if (type === "Attachment") {
        if (!uuid) {
          return { ok: false, reason: "Missing attachment UUID." };
        }
        if (!isValidUuid(uuid, { allowLocal: false })) {
          return { ok: false, reason: "Invalid attachment UUID." };
        }
        targetUrl = await getAttachmentURLByUUID(app, uuid);
      }
      return await saveRemoteUrlViaHost(app, targetUrl, filename);
    } catch (err) {
      console.error("[Media Manager] downloadMedia failed:", err);
      return {
        ok: false,
        reason: err?.message || String(err),
      };
    } finally {
      setPluginStatus(app, "");
    }
  }

  if (action === "saveExportFile" && payload && typeof payload === "object") {
    const content = typeof payload.content === "string" ? payload.content : "";
    const filename = sanitizeDownloadFilename(
      payload.filename,
      "media-manager-export.txt"
    );
    const mime = String(payload.mime || "text/plain;charset=utf-8");
    if (typeof app?.saveFile !== "function") {
      return { ok: false, reason: "app.saveFile unavailable" };
    }
    try {
      const blob = new Blob([content], { type: mime });
      await app.saveFile(blob, filename);
      return { ok: true, filename, size: blob.size };
    } catch (err) {
      console.error("[Media Manager] saveExportFile failed:", err);
      return { ok: false, reason: err?.message || String(err) };
    }
  }

  if (action === "saveAsNote" && payload && typeof payload === "object") {
    const items = Array.isArray(payload.items) ? payload.items : [];
    const filterLabel = String(payload.filterLabel || "All Media");
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    const noteName = `Media Manager Snapshot (${filterLabel}) - ${YYMMDD}_${HHMMSS}`;

    if (items.length === 0) {
      return { ok: false, reason: "No filtered items to save." };
    }

    setPluginStatus(app, "Saving filtered media list as a note…");
    try {
      const counts = { Attachment: 0, Image: 0, Video: 0, Link: 0 };
      const rows = items.map((it) => {
        const type = String(it.type || "Link");
        if (Object.prototype.hasOwnProperty.call(counts, type)) counts[type] += 1;
        const name = cleanDisplayText(it.name || "Untitled", {
          decodeUrl: type !== "Link",
          stripInlineMarkdown: type === "Link" || type === "Video",
        })
          .replace(/\|/g, "\\|")
          .replace(/\r?\n/g, " ");
        const noteNameClean = cleanDisplayText(it.noteName || "Untitled Note", {
          stripInlineMarkdown: true,
        })
          .replace(/\|/g, "\\|")
          .replace(/\r?\n/g, " ");
        const fmt = String(it.format || "—").toUpperCase();
        const tags = (Array.isArray(it.tagsList) ? it.tagsList.join(", ") : "")
          .replace(/\|/g, "\\|")
          .replace(/\r?\n/g, " ");
        const url = String(it.url || "")
          .replace(/\|/g, "\\|")
          .replace(/\r?\n/g, " ");
        return `| ${name} | ${type} | ${fmt} | ${noteNameClean} | ${tags} | ${url} |`;
      });

      const content = [
        `# Media Manager Snapshot`,
        ``,
        `- **Filter:** ${filterLabel}`,
        `- **Total:** ${items.length} items (${counts.Attachment} attachments, ${counts.Image} images, ${counts.Video} videos, ${counts.Link} links)`,
        `- **Generated:** ${YYMMDD}_${HHMMSS}`,
        ``,
        `| Name | Type | Format | Note | Tags | URL |`,
        `| --- | --- | --- | --- | --- | --- |`,
        ...rows,
        ``,
      ].join("\n");

      const noteUUID = await createReportNote(app, noteName, REPORT_TAG, content);
      await logAuditEntry(
        app,
        `\n- **Media Manager Option:** Viewer Save as Note, **Filter:** ${filterLabel}, **Items:** ${items.length}, **At:** ${YYMMDD}_${HHMMSS}.\n`
      );
      if (noteUUID) {
        await navigateToNote(app, noteUUID);
      }
      return { ok: true, noteUUID, noteName, count: items.length };
    } catch (err) {
      console.error("[Media Manager] saveAsNote failed:", err);
      return { ok: false, reason: err?.message || String(err) };
    } finally {
      setPluginStatus(app, "");
    }
  }

  return { ok: false, reason: `Unknown action: ${String(action)}` };
}
