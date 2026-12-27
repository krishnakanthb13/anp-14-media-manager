import {
  CANCEL_MESSAGE,
  DOWNLOAD_PROMPT_CONFIG,
  MISSING_SELECTION_MESSAGE,
} from "../constants.js";
import {
  dedupeMediaItems,
  extractDownloadLinks,
  formatDateTime,
  formatDownloadEntries,
  formatFromUrl,
  getCurrentDateTime,
  getDownloadHeader,
  groupCachedMediaByNote,
  isAudioAttachment,
  loadMediaCache,
  mapAttachmentItems,
  mapImageItems,
  mapVideoItems,
} from "../utils/index.js";
import { buildHtmlExport } from "../ui/htmlExportTemplate.js";
import {
  downloadTextFile,
  fetchFilteredNotes,
  getNoteAttachmentsByUUID,
  getNoteContentByUUID,
  getNoteImagesByUUID,
  logAuditEntry,
  setPluginStatus,
} from "../api/index.js";

const DOWNLOAD_FILENAME_MAP = {
  download_md: "Media_Manager_MD.md",
  download_csv: "Media_Manager_CSV.csv",
  download_txt: "Media_Manager_TXT.txt",
  download_json: "Media_Manager_JSON.json",
  download_html: "Media_Manager_HTML.html",
};

const VALID_OBJECT_TYPES = new Set([
  "all-attachments",
  "all-images",
  "all-videos",
  "all-audio",
  "all-links",
  "everything",
]);

/**
 * Exports matching media metadata from filtered notes as MD, CSV, TXT, JSON, or HTML.
 * @param {object} app
 * @returns {Promise<void>}
 */
export async function runDownload(app) {
  let result;
  try {
    result = await app.prompt(
      DOWNLOAD_PROMPT_CONFIG.title,
      DOWNLOAD_PROMPT_CONFIG.options
    );
  } catch (err) {
    console.error("[Media Manager] Download prompt failed:", err);
    await app.alert(`Failed to open Download prompt: ${err?.message || err}`);
    return;
  }

  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }

  const [tagNamesOr, tagNamesAnd, objectType, dwFormat] = result;

  if (!objectType || !dwFormat) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  if (!VALID_OBJECT_TYPES.has(objectType)) {
    await app.alert(`Invalid object type selected: ${objectType}`);
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(DOWNLOAD_FILENAME_MAP, dwFormat)) {
    await app.alert(`Invalid download format selected: ${dwFormat}`);
    return;
  }

  setPluginStatus(app, "Preparing Media Manager export…");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes =
      cachedNotes || (await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd));
    const header = getDownloadHeader(dwFormat);
    const outputParts = header ? [header] : [];

    const needsAttachments =
      objectType === "all-attachments" || objectType === "everything";
    const needsAudio = objectType === "all-audio";
    const needsAttachmentApi = needsAttachments || needsAudio;
    const needsImages =
      objectType === "all-images" || objectType === "everything";
    const needsVideos =
      objectType === "all-videos" || objectType === "everything";
    const needsLinks =
      objectType === "all-links" || objectType === "everything";
    const needsMarkdown = needsVideos || needsLinks;

    let totalItems = 0;

    for (const note of notes) {
      try {
        const noteUUID = note.uuid;
        let markdown = "";
        let attachmentsAPI = [];
        let imagesAPI = [];

        if (cachedNotes) {
          attachmentsAPI = needsAttachmentApi
            ? note.attachments || []
            : [];
          imagesAPI = needsImages ? note.images || [] : [];
        } else {
          const requestedMask = [
            needsMarkdown,
            needsAttachmentApi,
            needsImages,
          ];
          const results = await Promise.allSettled([
            needsMarkdown ? getNoteContentByUUID(app, noteUUID) : null,
            needsAttachmentApi
              ? getNoteAttachmentsByUUID(app, noteUUID)
              : null,
            needsImages ? getNoteImagesByUUID(app, noteUUID) : null,
          ]);
          const requestedResults = results.filter((_, idx) => requestedMask[idx]);
          const allRejected =
            requestedResults.length > 0 &&
            requestedResults.every((r) => r.status === "rejected");
          if (allRejected) {
            console.warn(
              `Error processing note ${note.uuid}. Skipping.`,
              requestedResults.map((r) => r.reason)
            );
            continue;
          }
          markdown =
            results[0].status === "fulfilled" &&
            typeof results[0].value === "string"
              ? results[0].value
              : "";
          attachmentsAPI =
            results[1].status === "fulfilled" &&
            Array.isArray(results[1].value)
              ? results[1].value
              : [];
          imagesAPI =
            results[2].status === "fulfilled" &&
            Array.isArray(results[2].value)
              ? results[2].value
              : [];
        }

        let items = [];

        if (needsAttachments) {
          items = items.concat(mapAttachmentItems(attachmentsAPI));
        } else if (needsAudio) {
          items = items.concat(
            mapAttachmentItems(attachmentsAPI.filter(isAudioAttachment))
          );
        }
        if (needsImages) {
          items = items.concat(mapImageItems(imagesAPI));
        }
        if (needsVideos) {
          items = items.concat(
            cachedNotes
              ? dedupeMediaItems(
                  (note.videos || []).map((v) => ({
                    ...v,
                    type: "Video",
                  })),
                  (item) => item.url || ""
                )
              : mapVideoItems(markdown)
          );
        }
        if (needsLinks) {
          items = items.concat(
            cachedNotes
              ? dedupeMediaItems(
                  (note.links || []).map((l) => ({
                    ...l,
                    format: formatFromUrl(l.url),
                    type: "Link",
                  })),
                  (item) => item.url || ""
                )
              : extractDownloadLinks(markdown)
          );
        }

        const formatted = formatDownloadEntries(
          items,
          note,
          dwFormat,
          objectType
        );
        if (formatted) {
          outputParts.push(formatted);
          totalItems += items.length;
        }
      } catch (err) {
        console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
      }
    }

    const outputContent = outputParts.join("");
    const timestamp = getCurrentDateTime();
    const { YYMMDD, HHMMSS } = timestamp;
    const filename = DOWNLOAD_FILENAME_MAP[dwFormat];

    if (totalItems === 0) {
      await app.alert("No matching media items were found to export.");
    } else if (filename && outputContent.length > 0) {
      const fileBody =
        dwFormat === "download_html"
          ? buildHtmlExport(outputContent)
          : outputContent;
      await downloadTextFile(fileBody, filename, timestamp, app);
    }

    const cached = cachedNotes ? loadMediaCache() : null;
    const cacheInfo = cachedNotes
      ? `; Data: Cached (refreshed ${formatDateTime(cached?.refreshedAt) || cached?.refreshedAt || "unknown"})`
      : "; Data: Live scan";
    const auditReport = `
- **Media Manager Option:** Download!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; Download Format: ${dwFormat}; Items: ${totalItems}${cacheInfo}; **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
  } catch (err) {
    console.error("[Media Manager] Download export failed:", err);
    await app.alert(`Failed to export media: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}
