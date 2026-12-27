import {
  AMPLENOTE_IMAGES_PREFIX,
  SCAN_BATCH_SIZE,
} from "../constants.js";
import {
  extractExternalLinks,
  extractVideos,
  formatDateTime,
} from "../utils/index.js";

function assertUUID(uuid, label = "noteUUID") {
  if (!uuid || typeof uuid !== "string") {
    throw new Error(`Invalid ${label}: expected a non-empty string.`);
  }
}

function yieldToEventLoop() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function normalizeTagValues(value) {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? [value]
      : [];
  const tags = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    for (const tag of item
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)) {
      if (!tags.includes(tag)) tags.push(tag);
    }
  }
  return tags;
}

/**
 * Update Amplenote's running-plugin status indicator when supported.
 * @param {object} app
 * @param {string} message
 */
export function setPluginStatus(app, message) {
  if (typeof app?.context?.setStatus === "function") {
    app.context.setStatus(message);
  }
}

/**
 * Retrieve the current plugin's UUID from app context.
 * @param {object} app
 * @returns {string|undefined}
 */
export function getPluginUuid(app) {
  return app?.context?.pluginUUID;
}

/**
 * Look up a single note handle by UUID.
 * @param {object} app
 * @param {string} uuid
 * @returns {Promise<object|null>}
 */
export async function findNoteByUuid(app, uuid) {
  if (!uuid || typeof uuid !== "string") {
    return null;
  }
  try {
    return await app.findNote({ uuid });
  } catch (err) {
    console.error(`Failed to find note ${uuid}:`, err);
    throw err;
  }
}

/**
 * Fetches notes matching OR/AND tag filters (or `^vault` if none), properly
 * intersecting AND tags, deduplicating by UUID, and sorting ascending by name.
 * @param {object} app
 * @param {string | string[] | undefined} tagNamesOr
 * @param {string | string[] | undefined} tagNamesAnd
 * @returns {Promise<Array<{ uuid: string, name: string, tags: Array<string>, created?: number, updated?: number }>>}
 */
export async function fetchFilteredNotes(app, tagNamesOr, tagNamesAnd) {
  const tagsOr = normalizeTagValues(tagNamesOr);
  const tagsAnd = normalizeTagValues(tagNamesAnd);

  try {
    let matched = null;

    if (tagsOr.length === 0 && tagsAnd.length === 0) {
      const vaultNotes = await app.filterNotes({ group: "^vault" });
      matched = new Map();
      for (const note of vaultNotes || []) {
        if (note?.uuid && !matched.has(note.uuid)) matched.set(note.uuid, note);
      }
    } else {
      const collectByTag = async (tag) => {
        const notes = await app.filterNotes({ tag });
        const byUuid = new Map();
        for (const note of notes || []) {
          if (note?.uuid) byUuid.set(note.uuid, note);
        }
        return byUuid;
      };

      for (const tag of tagsOr) {
        const notes = await collectByTag(tag);
        if (matched === null) {
          matched = notes;
        } else {
          for (const [uuid, note] of notes) matched.set(uuid, note);
        }
      }

      if (tagsAnd.length > 0) {
        let andMatched = null;
        for (const tag of tagsAnd) {
          const notes = await collectByTag(tag);
          if (andMatched === null) {
            andMatched = notes;
          } else {
            andMatched = new Map(
              [...andMatched].filter(([uuid]) => notes.has(uuid))
            );
          }
        }
        if (matched === null) {
          matched = andMatched;
        } else {
          matched = new Map(
            [...matched].filter(([uuid]) => andMatched.has(uuid))
          );
        }
      }
    }

    const uniqueNotes = matched ? [...matched.values()] : [];
    uniqueNotes.sort((a, b) => {
      const nameA = (a.name || "").toUpperCase();
      const nameB = (b.name || "").toUpperCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;
      return 0;
    });

    return uniqueNotes;
  } catch (err) {
    console.error("Failed to filter notes:", err);
    throw err;
  }
}

/**
 * Creates a new report note and populates its markdown content.
 * @param {object} app
 * @param {string} noteName
 * @param {Array<string>} tagName
 * @param {string} content
 * @returns {Promise<string>}
 */
export async function createReportNote(app, noteName, tagName, content) {
  try {
    const noteUUID = await app.createNote(noteName, tagName);
    await app.replaceNoteContent({ uuid: noteUUID }, content);
    return noteUUID;
  } catch (err) {
    console.error(`Failed to create report note "${noteName}":`, err);
    throw err;
  }
}

/**
 * Navigates to the specified note inside Amplenote.
 * @param {object} app
 * @param {string} noteUUID
 * @returns {Promise<void>}
 */
export async function navigateToNote(app, noteUUID) {
  assertUUID(noteUUID);
  try {
    await app.navigate(`https://www.amplenote.com/notes/${noteUUID}`);
  } catch (err) {
    console.error(`Failed to navigate to note ${noteUUID}:`, err);
    throw err;
  }
}

/**
 * Retrieves markdown content for a note by UUID.
 * @param {object} app
 * @param {string} uuid
 * @returns {Promise<string>}
 */
export async function getNoteContentByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    return await app.getNoteContent({ uuid });
  } catch (err) {
    console.error(`Failed to get content for note ${uuid}:`, err);
    throw err;
  }
}

/**
 * Retrieves attachment metadata for a note by UUID.
 * @param {object} app
 * @param {string} uuid
 * @returns {Promise<Array<{ name: string, uuid: string }>>}
 */
export async function getNoteAttachmentsByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    return await app.getNoteAttachments({ uuid });
  } catch (err) {
    console.error(`Failed to get attachments for note ${uuid}:`, err);
    throw err;
  }
}

/**
 * Retrieves image metadata for a note by UUID.
 * @param {object} app
 * @param {string} uuid
 * @returns {Promise<Array<{ src: string }>>}
 */
export async function getNoteImagesByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    return await app.getNoteImages({ uuid });
  } catch (err) {
    console.error(`Failed to get images for note ${uuid}:`, err);
    throw err;
  }
}

/**
 * Resolves a downloadable URL for an attachment UUID.
 * @param {object} app
 * @param {string} uuid
 * @returns {Promise<string>}
 */
export async function getAttachmentURLByUUID(app, uuid) {
  assertUUID(uuid, "attachmentUUID");
  try {
    return await app.getAttachmentURL(uuid);
  } catch (err) {
    console.error(`Failed to get URL for attachment ${uuid}:`, err);
    throw err;
  }
}

/**
 * Open the interactive Media Manager in Amplenote's Full Screen embed viewer.
 * @param {object} app
 * @param {object} [initialArgs={}]
 * @returns {Promise<void>}
 */
export async function openFullScreenViewer(app, initialArgs = {}) {
  if (typeof app?.openEmbed !== "function") {
    throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
  }
  await app.openEmbed({ view: "fullscreen", ...initialArgs });
  const pluginUUID = getPluginUuid(app);
  if (pluginUUID && typeof app.navigate === "function") {
    try {
      await app.navigate(
        `https://www.amplenote.com/notes/plugins/${pluginUUID}`
      );
    } catch (err) {
      console.warn(
        "[Media Manager] Optional navigate after openEmbed failed:",
        err
      );
    }
  }
}

/**
 * Safely extract hostname from a URL string.
 * @param {string} url
 * @returns {string}
 */
function getHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

/**
 * Scan notes cooperatively in batches and return deduplicated media records
 * across every legacy media type: Attachment, Image, Video, and Link.
 * @param {object} app
 * @param {object} [options={}]
 * @param {string} [options.noteUuid]
 * @param {string|string[]} [options.tagNamesOr]
 * @param {string|string[]} [options.tagNamesAnd]
 * @returns {Promise<{ items: Array, noteCount: number, failedCount: number }>}
 */
export async function scanNotesMedia(app, options = {}) {
  const { noteUuid = "", tagNamesOr = "", tagNamesAnd = "" } = options;

  let notes = [];
  if (noteUuid) {
    const single = await findNoteByUuid(app, noteUuid);
    notes = single ? [single] : [];
  } else {
    notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  }

  const items = [];
  const seen = new Set();
  let failedCount = 0;

  const pushUnique = (item) => {
    const key = `${item.noteUuid}|${item.type}|${item.url}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push(item);
  };

  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    try {
      const [markdown, attachmentsAPI, imagesAPI] = await Promise.all([
        getNoteContentByUUID(app, note.uuid),
        getNoteAttachmentsByUUID(app, note.uuid),
        getNoteImagesByUUID(app, note.uuid),
      ]);

      const noteName = note.name || "Untitled Note";
      const noteUrl = `https://www.amplenote.com/notes/${note.uuid}`;
      const tagsList = Array.isArray(note.tags)
        ? note.tags.filter(Boolean)
        : [];
      const created = note.created ? formatDateTime(note.created) : "";
      const updated = note.updated ? formatDateTime(note.updated) : "";
      const base = { noteName, noteUuid: note.uuid, noteUrl, tagsList, created, updated };

      for (const att of Array.isArray(attachmentsAPI) ? attachmentsAPI : []) {
        const name = String(att?.name || "Attachment");
        const uuid = String(att?.uuid || "");
        const format = name.includes(".")
          ? name.split(".").pop().toLowerCase()
          : "";
        pushUnique({
          ...base,
          name,
          url: `attachment://${uuid}`,
          uuid,
          format,
          type: "Attachment",
          host: "amplenote-attachment",
          isAmplenote: true,
        });
      }

      for (const img of Array.isArray(imagesAPI) ? imagesAPI : []) {
        const src = String(img?.src || "");
        if (!src) continue;
        const cleanSrc = src.split("?")[0];
        const name = cleanSrc.split("/").pop() || src;
        const format = name.includes(".")
          ? name.split(".").pop().toLowerCase()
          : "";
        const isAmplenote = src.startsWith(AMPLENOTE_IMAGES_PREFIX);
        pushUnique({
          ...base,
          name,
          url: src,
          uuid: "",
          format,
          type: "Image",
          host: isAmplenote ? "images.amplenote.com" : getHostname(src),
          isAmplenote,
        });
      }

      const videos = extractVideos(markdown);
      for (const vid of videos) {
        pushUnique({
          ...base,
          name: vid.name || vid.url.split("/").pop() || "Video",
          url: vid.url,
          uuid: "",
          format: String(vid.format || "").toLowerCase(),
          type: "Video",
          host: getHostname(vid.url) || "images.amplenote.com",
          isAmplenote: vid.url.startsWith(AMPLENOTE_IMAGES_PREFIX),
        });
      }

      const links = extractExternalLinks(markdown);
      for (const lnk of links) {
        const url = String(lnk?.url || "");
        if (!url) continue;
        const pathTail = url.split("?")[0].split("#")[0].split("/").pop() || "";
        const format = pathTail.includes(".")
          ? pathTail.split(".").pop().toLowerCase()
          : "url";
        pushUnique({
          ...base,
          name: lnk.name || url,
          url,
          uuid: "",
          format,
          type: "Link",
          host: getHostname(url),
          isAmplenote: false,
        });
      }
    } catch (err) {
      failedCount += 1;
      console.error("[Media Manager] Error scanning note:", note?.uuid, err);
    }

    if ((i + 1) % SCAN_BATCH_SIZE === 0) {
      await yieldToEventLoop();
    }
  }

  return {
    items,
    noteCount: notes.length,
    failedCount,
  };
}
