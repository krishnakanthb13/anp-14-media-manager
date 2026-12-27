import {
  CANCEL_MESSAGE,
  MISSING_SELECTION_MESSAGE,
  REPORT_PROMPT_CONFIG,
  REPORT_TAG,
} from "../constants.js";
import {
  countAttachmentsByExtension,
  countAudioByFormat,
  countImagesByExtension,
  countVideosByFormat,
  dedupeMediaItems,
  extractExternalLinks,
  extractVideos,
  formatDateTime,
  getCurrentDateTime,
  groupCachedMediaByNote,
  loadMediaCache,
  splitImagesByHost,
} from "../utils/index.js";
import {
  buildAttachmentsReportFooter,
  buildAttachmentsReportHeader,
  buildAttachmentsReportRow,
  buildAudioReportFooter,
  buildAudioReportHeader,
  buildAudioReportRow,
  buildBasicReportFooter,
  buildBasicReportHeader,
  buildBasicReportRow,
  buildImagesReportFooter,
  buildImagesReportHeader,
  buildImagesReportRow,
  buildVideosReportFooter,
  buildVideosReportHeader,
  buildVideosReportRow,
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
  "basic",
  "attachments",
  "amplenote-images",
  "amplenote-videos",
  "audio",
]);

const hasAnyItems = (counts) =>
  Object.values(counts).some((group) => group.length > 0);

const dedupeAttachments = (items) =>
  dedupeMediaItems(items, (item) =>
    item?.uuid ? `uuid:${item.uuid}` : `name:${item?.name || ""}`
  );
const dedupeImages = (items) =>
  dedupeMediaItems(items, (item) => `src:${item?.src || ""}`);

function formatCacheNote() {
  const cached = loadMediaCache();
  const when =
    formatDateTime(cached?.refreshedAt) || cached?.refreshedAt || "unknown";
  return `> **Data source:** Cached media index refreshed at ${when}.\n\n`;
}

/**
 * Generates a summary count report note for the selected tags and media type.
 * @param {object} app
 * @returns {Promise<void>}
 */
export async function runReport(app) {
  let result;
  try {
    result = await app.prompt(
      REPORT_PROMPT_CONFIG.title,
      REPORT_PROMPT_CONFIG.options
    );
  } catch (err) {
    console.error("[Media Manager] Report prompt failed:", err);
    await app.alert(`Failed to open Report prompt: ${err?.message || err}`);
    return;
  }

  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }

  const [tagNamesOr, tagNamesAnd, objectType] = result;

  if (!objectType) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  if (!VALID_OBJECT_TYPES.has(objectType)) {
    await app.alert(`Invalid object type selected: ${objectType}`);
    return;
  }

  setPluginStatus(app, "Generating Media Manager report…");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes =
      cachedNotes || (await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd));
    const reportParts = [];
    const cacheNote = cachedNotes ? formatCacheNote() : "";

    if (objectType === "basic") {
      reportParts.push(buildBasicReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);

      for (const note of notes) {
        try {
          let markdown = "";
          let attachmentsAPI = [];
          let imagesAPI = [];
          if (cachedNotes) {
            attachmentsAPI = dedupeAttachments(note.attachments);
            imagesAPI = dedupeImages(note.images);
          } else {
            const results = await Promise.allSettled([
              getNoteContentByUUID(app, note.uuid),
              getNoteAttachmentsByUUID(app, note.uuid),
              getNoteImagesByUUID(app, note.uuid),
            ]);
            if (results.every((r) => r.status === "rejected")) {
              console.warn(
                `Error processing note ${note.uuid}. Skipping.`,
                results.map((r) => r.reason)
              );
              continue;
            }
            markdown =
              results[0].status === "fulfilled"
                ? String(results[0].value ?? "")
                : "";
            attachmentsAPI = dedupeAttachments(
              results[1].status === "fulfilled" ? results[1].value : []
            );
            imagesAPI = dedupeImages(
              results[2].status === "fulfilled" ? results[2].value : []
            );
          }

          const { ampleNoteImages, nonAmpleNoteImages } =
            splitImagesByHost(imagesAPI);
          const ampleNoteVideos = cachedNotes
            ? dedupeMediaItems(note.videos, (item) => item?.url || "")
            : extractVideos(markdown);
          const links = cachedNotes
            ? dedupeMediaItems(note.links, (item) => item?.url || "")
            : extractExternalLinks(markdown);

          if (
            attachmentsAPI.length > 0 ||
            imagesAPI.length > 0 ||
            ampleNoteVideos.length > 0 ||
            links.length > 0
          ) {
            reportParts.push(
              buildBasicReportRow(note, {
                attachments: attachmentsAPI.length,
                images: imagesAPI.length,
                ampleNoteImages: ampleNoteImages.length,
                nonAmpleNoteImages: nonAmpleNoteImages.length,
                videos: ampleNoteVideos.length,
                links: links.length,
              })
            );
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }

      reportParts.push(buildBasicReportFooter());
    }

    if (objectType === "attachments") {
      reportParts.push(buildAttachmentsReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);

      for (const note of notes) {
        try {
          const attachmentsAPI = cachedNotes
            ? dedupeAttachments(note.attachments)
            : dedupeAttachments(
                await getNoteAttachmentsByUUID(app, note.uuid)
              );
          const counts = countAttachmentsByExtension(attachmentsAPI);

          if (hasAnyItems(counts)) {
            reportParts.push(buildAttachmentsReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }

      reportParts.push(buildAttachmentsReportFooter());
    }

    if (objectType === "amplenote-images") {
      reportParts.push(buildImagesReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);

      for (const note of notes) {
        try {
          const imagesAPI = cachedNotes
            ? dedupeImages(note.images)
            : dedupeImages(await getNoteImagesByUUID(app, note.uuid));
          const counts = countImagesByExtension(imagesAPI);

          if (hasAnyItems(counts)) {
            reportParts.push(buildImagesReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }

      reportParts.push(buildImagesReportFooter());
    }

    if (objectType === "amplenote-videos") {
      reportParts.push(buildVideosReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);

      for (const note of notes) {
        try {
          const ampleNoteVideos = cachedNotes
            ? dedupeMediaItems(note.videos, (item) => item?.url || "")
            : extractVideos(await getNoteContentByUUID(app, note.uuid));
          const counts = countVideosByFormat(ampleNoteVideos);

          if (hasAnyItems(counts)) {
            reportParts.push(buildVideosReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }

      reportParts.push(buildVideosReportFooter());
    }

    if (objectType === "audio") {
      reportParts.push(buildAudioReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);

      for (const note of notes) {
        try {
          const attachmentsAPI = cachedNotes
            ? dedupeAttachments(note.attachments)
            : dedupeAttachments(
                await getNoteAttachmentsByUUID(app, note.uuid)
              );
          const counts = countAudioByFormat(attachmentsAPI);

          if (hasAnyItems(counts)) {
            reportParts.push(buildAudioReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }

      reportParts.push(buildAudioReportFooter());
    }

    const markdownReport = reportParts.join("");
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    const newNoteName = `MD Media Manager: Report ${YYMMDD}_${HHMMSS}`;
    const noteUUID = await createReportNote(
      app,
      newNoteName,
      REPORT_TAG,
      markdownReport
    );

    const cacheSuffix = cachedNotes ? "; Data: Cached" : "; Data: Live scan";
    const auditReport = `
- **Media Manager Option:** Report!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}${cacheSuffix}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
    await navigateToNote(app, noteUUID);
  } catch (err) {
    console.error("[Media Manager] Report generation failed:", err);
    await app.alert(`Failed to generate report: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}
