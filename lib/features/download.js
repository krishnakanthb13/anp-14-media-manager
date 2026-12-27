import {
  CANCEL_MESSAGE,
  DOWNLOAD_PROMPT_CONFIG,
  MISSING_SELECTION_MESSAGE,
} from "../constants.js";
import {
  extractDownloadLinks,
  formatDownloadEntries,
  getCurrentDateTime,
  getDownloadHeader,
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
} from "../api/index.js";

/**
 * Exports matching media metadata from filtered notes as MD, CSV, TXT, JSON, or HTML.
 * @param {object} app
 * @returns {Promise<void>}
 */
export async function runDownload(app) {
  const result = await app.prompt(
    DOWNLOAD_PROMPT_CONFIG.title,
    DOWNLOAD_PROMPT_CONFIG.options
  );

  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }

  const [tagNamesOr, tagNamesAnd, objectType, dwFormat] = result;

  if (!objectType || !dwFormat) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }

  const notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  const header = getDownloadHeader(dwFormat);
  const outputParts = header ? [header] : [];

  const needsAttachments =
    objectType === "all-attachments" || objectType === "everything";
  const needsImages =
    objectType === "all-images" || objectType === "everything";
  const needsVideos =
    objectType === "all-videos" || objectType === "everything";
  const needsLinks = objectType === "all-links" || objectType === "everything";
  const needsMarkdown = needsVideos || needsLinks;

  for (const note of notes) {
    try {
      const noteUUID = note.uuid;
      const [markdown, attachmentsAPI, imagesAPI] = await Promise.all([
        needsMarkdown ? getNoteContentByUUID(app, noteUUID) : null,
        needsAttachments ? getNoteAttachmentsByUUID(app, noteUUID) : null,
        needsImages ? getNoteImagesByUUID(app, noteUUID) : null,
      ]);

      let items = [];

      if (attachmentsAPI) {
        items = items.concat(mapAttachmentItems(attachmentsAPI));
      }
      if (imagesAPI) {
        items = items.concat(mapImageItems(imagesAPI));
      }
      if (needsVideos && markdown) {
        items = items.concat(mapVideoItems(markdown));
      }
      if (needsLinks && markdown) {
        items = items.concat(extractDownloadLinks(markdown));
      }

      const formatted = formatDownloadEntries(
        items,
        note,
        dwFormat,
        objectType
      );
      if (formatted) {
        outputParts.push(formatted);
      }
    } catch (err) {
      console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
    }
  }

  const outputContent = outputParts.join("");
  const timestamp = getCurrentDateTime();
  const { YYMMDD, HHMMSS } = timestamp;

  if (dwFormat === "download_md" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_MD.md", timestamp);
  } else if (dwFormat === "download_csv" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_CSV.csv", timestamp);
  } else if (dwFormat === "download_txt" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_TXT.txt", timestamp);
  } else if (dwFormat === "download_json" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_JSON.json", timestamp);
  } else if (dwFormat === "download_html" && outputContent.length > 0) {
    downloadTextFile(
      buildHtmlExport(outputContent),
      "Media_Manager_HTML.html",
      timestamp
    );
  }

  const auditReport = `
- **Media Manager Option:** Download!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; Download Format: ${dwFormat}; **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
}
