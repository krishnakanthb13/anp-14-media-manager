function assertUUID(uuid, label = "noteUUID") {
  if (!uuid || typeof uuid !== "string") {
    throw new Error(`Invalid ${label}: expected a non-empty string.`);
  }
}

/**
 * Fetches notes matching OR/AND tag filters (or `^vault` if none), deduplicates
 * by note UUID, and sorts ascending by note name.
 * @param {object} app
 * @param {string | undefined} tagNamesOr
 * @param {string | undefined} tagNamesAnd
 * @returns {Promise<Array<{ uuid: string, name: string, tags: Array<string>, created?: number, updated?: number }>>}
 */
export async function fetchFilteredNotes(app, tagNamesOr, tagNamesAnd) {
  const tagsArray = tagNamesOr
    ? tagNamesOr.split(",").map((tag) => tag.trim()).filter(Boolean)
    : [];

  let filteredNotes = [];

  try {
    if (tagsArray.length > 0 || tagNamesAnd) {
      if (tagsArray.length > 0) {
        for (const tag of tagsArray) {
          const notesByTag = await app.filterNotes({ tag });
          filteredNotes.push(...notesByTag);
        }
      }

      if (tagNamesAnd) {
        const notesByGroup = await app.filterNotes({ tag: tagNamesAnd });
        filteredNotes.push(...notesByGroup);
      }
    } else {
      const notesByGroup = await app.filterNotes({ group: "^vault" });
      filteredNotes.push(...notesByGroup);
    }
  } catch (err) {
    console.error("Failed to filter notes:", err);
    throw err;
  }

  const uniqueNotesByUUID = new Map();
  for (const note of filteredNotes) {
    if (note?.uuid && !uniqueNotesByUUID.has(note.uuid)) {
      uniqueNotesByUUID.set(note.uuid, note);
    }
  }

  const uniqueNotes = [...uniqueNotesByUUID.values()];
  uniqueNotes.sort((a, b) => {
    const nameA = (a.name || "").toUpperCase();
    const nameB = (b.name || "").toUpperCase();
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });

  return uniqueNotes;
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
