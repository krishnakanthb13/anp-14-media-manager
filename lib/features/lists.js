import {
  ATTACHMENT_FILE_TYPES,
  AUDIO_FILE_TYPES,
  CANCEL_MESSAGE,
  HORIZONTAL_LINE,
  IMAGE_FILE_TYPES,
  LIST_PROMPT_CONFIG,
  MISSING_SELECTION_MESSAGE,
  REPORT_TAG,
  VIDEO_FILE_TYPES,
} from "../constants.js";
import {
  cleanDisplayText,
  dedupeMediaItems,
  extractExternalLinks,
  extractVideos,
  formatDateTime,
  getCurrentDateTime,
  groupCachedMediaByNote,
  loadMediaCache,
} from "../utils/index.js";
import {
  buildListHeader,
  buildNoteSectionHeader,
} from "../ui/reportTemplates.js";
import {
  createReportNote,
  fetchFilteredNotes,
  getNoteAttachmentsByUUID,
  getNoteContentByUUID,
  getNoteImagesByUUID,
  logAuditEntry,
  navigateToNote,
  setPluginStatus,
} from "../api/index.js";

const VALID_OBJECT_TYPES = new Set([
  "all-attachments",
  "all-images",
  "all-videos",
  "all-audio",
  "all-links",
]);

const hasExt = (value, ext) =>
  String(value || "")
    .split(/[?#]/)[0]
    .toLowerCase()
    .endsWith(ext);

const dedupeAttachments = (items) =>
  dedupeMediaItems(
    (Array.isArray(items) ? items : []).filter(
      (item) => item && String(item.uuid || "").trim()
    ),
    (item) => `uuid:${item.uuid}`
  );
const dedupeImages = (items) =>
  dedupeMediaItems(items, (item) => `src:${item?.src || ""}`);
const dedupeByUrl = (items) =>
  dedupeMediaItems(items, (item) => `url:${item?.url || ""}`);

function formatCacheNote() {
  const cached = loadMediaCache();
  const when =
    formatDateTime(cached?.refreshedAt) || cached?.refreshedAt || "unknown";
  return `> **Data source:** Cached media index refreshed at ${when}.\n\n`;
}

/**
 * Generates a document-style listing note of media items matching the selected tags and type.
 * @param {object} app
 * @returns {Promise<void>}
 */
export async function runLists(app) {
  let result;
  try {
    result = await app.prompt(
      LIST_PROMPT_CONFIG.title,
      LIST_PROMPT_CONFIG.options
    );
  } catch (err) {
    console.error("[Media Manager] Lists prompt failed:", err);
    await app.alert(`Failed to open Lists prompt: ${err?.message || err}`);
    return;
  }

  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }

  const [tagNamesOr, tagNamesAnd, objectType] = result;
  const listFormat = "document";

  if (!objectType) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  if (!VALID_OBJECT_TYPES.has(objectType)) {
    await app.alert(`Invalid object type selected: ${objectType}`);
    return;
  }

  setPluginStatus(app, "Generating Media Manager list…");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes =
      cachedNotes || (await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd));
    const reportParts = [
      buildListHeader(objectType, listFormat, tagNamesAnd, tagNamesOr),
    ];
    if (cachedNotes) reportParts.push(formatCacheNote());

    if (objectType === "all-attachments") {
      for (const note of notes) {
        try {
          const attachmentsAPI = dedupeAttachments(
            cachedNotes
              ? note.attachments
              : await getNoteAttachmentsByUUID(app, note.uuid)
          );

          if (attachmentsAPI.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));

            ATTACHMENT_FILE_TYPES.forEach(({ type, ext }) => {
              const filteredAttachments = attachmentsAPI.filter((attachment) =>
                hasExt(attachment?.name, ext)
              );

              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments
                  .map((link) => {
                    const label =
                      cleanDisplayText(link.name, {
                        decodeUrl: true,
                        stripInlineMarkdown: false,
                      }) || link.name;
                    return `[${label}](${link.uuid})`;
                  })
                  .join("\n");
                reportParts.push(
                  `### File Type: ${type}\n\n${clickableLinks}\n`
                );
              }
            });

            reportParts.push(`\n${HORIZONTAL_LINE}\n`);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }

    if (objectType === "all-images") {
      for (const note of notes) {
        try {
          const imagesAPI = dedupeImages(
            cachedNotes ? note.images : await getNoteImagesByUUID(app, note.uuid)
          );

          if (imagesAPI.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));

            IMAGE_FILE_TYPES.forEach(({ type, ext }) => {
              const filteredAttachments = imagesAPI.filter((attachment) =>
                hasExt(attachment?.src, ext)
              );

              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments
                  .map((link) => {
                    const rawName =
                      link.src.split(/[?#]/)[0].split("/").pop() || link.src;
                    const label =
                      cleanDisplayText(rawName, {
                        decodeUrl: true,
                        stripInlineMarkdown: false,
                      }) || rawName;
                    return `[${label}](${link.src})`;
                  })
                  .join("\n");
                reportParts.push(
                  `### File Type: ${type}\n\n${clickableLinks}\n`
                );
              }
            });

            const otherAttachments = imagesAPI.filter(
              (attachment) =>
                !IMAGE_FILE_TYPES.some(({ ext }) =>
                  hasExt(attachment?.src, ext)
                )
            );

            if (otherAttachments.length > 0) {
              const clickableLinks = otherAttachments
                .map((link) => {
                  const rawName =
                    link.src.split(/[?#]/)[0].split("/").pop() || link.src;
                  const label =
                    cleanDisplayText(rawName, {
                      decodeUrl: true,
                      stripInlineMarkdown: false,
                    }) || rawName;
                  return `[${label}](${link.src})`;
                })
                .join("\n");
              reportParts.push(`### File Type: Other\n\n${clickableLinks}\n`);
            }

            reportParts.push(`\n${HORIZONTAL_LINE}\n`);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }

    if (objectType === "all-videos") {
      for (const note of notes) {
        try {
          const ampleNoteVideos = dedupeByUrl(
            cachedNotes
              ? note.videos
              : extractVideos(await getNoteContentByUUID(app, note.uuid))
          );

          if (ampleNoteVideos.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));

            VIDEO_FILE_TYPES.forEach(({ type, ext }) => {
              const filteredAttachments = ampleNoteVideos.filter((attachment) =>
                hasExt(attachment?.url, ext)
              );

              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments
                  .map((link) => `[${link.name}](${link.url})`)
                  .join("\n");
                reportParts.push(
                  `### File Type: ${type}\n\n${clickableLinks}\n`
                );
              }
            });

            reportParts.push(`\n${HORIZONTAL_LINE}\n`);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }

    if (objectType === "all-audio") {
      for (const note of notes) {
        try {
          const attachmentsAPI = dedupeAttachments(
            cachedNotes
              ? note.attachments
              : await getNoteAttachmentsByUUID(app, note.uuid)
          );
          const matchesAudioEntry = (att, { ext, requiresAudioMime }) => {
            if (!hasExt(att?.name, ext)) return false;
            if (!requiresAudioMime) return true;
            return String(att?.type || att?.mime || "")
              .toLowerCase()
              .startsWith("audio/");
          };
          const audioAttachments = attachmentsAPI.filter((att) =>
            AUDIO_FILE_TYPES.some((entry) => matchesAudioEntry(att, entry))
          );

          if (audioAttachments.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));

            AUDIO_FILE_TYPES.forEach((entry) => {
              const filteredAttachments = audioAttachments.filter((att) =>
                matchesAudioEntry(att, entry)
              );

              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments
                  .map((link) => {
                    const label =
                      cleanDisplayText(link.name, {
                        decodeUrl: true,
                        stripInlineMarkdown: false,
                      }) || link.name;
                    return `[${label}](${link.uuid})`;
                  })
                  .join("\n");
                reportParts.push(
                  `### File Type: ${entry.type}\n\n${clickableLinks}\n`
                );
              }
            });

            reportParts.push(HORIZONTAL_LINE);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }

    if (objectType === "all-links") {
      for (const note of notes) {
        try {
          const links = dedupeByUrl(
            cachedNotes
              ? note.links
              : extractExternalLinks(
                  await getNoteContentByUUID(app, note.uuid)
                )
          );

          if (links.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));
            const clickableLinks = links
              .map((link) => {
                const label =
                  cleanDisplayText(link.name, { stripInlineMarkdown: true }) ||
                  link.name;
                return `[${label}](${link.url})`;
              })
              .join("\n");
            reportParts.push(
              `### File Type: Links\n\n${clickableLinks}\n\n${HORIZONTAL_LINE}\n`
            );
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }

    const markdownReport = reportParts.join("");
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    const newNoteName = `MD Media Manager: List ${YYMMDD}_${HHMMSS}`;
    const noteUUID = await createReportNote(
      app,
      newNoteName,
      REPORT_TAG,
      markdownReport
    );

    const cacheSuffix = cachedNotes ? "; Data: Cached" : "; Data: Live scan";
    const auditReport = `
- **Media Manager Option:** Lists!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}${cacheSuffix}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
    await navigateToNote(app, noteUUID);
  } catch (err) {
    console.error("[Media Manager] List generation failed:", err);
    await app.alert(`Failed to generate list: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}
