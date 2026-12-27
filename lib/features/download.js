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
  groupCachedMediaByNote,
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

  setPluginStatus(app, "Preparing Media Manager export…");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes = cachedNotes || (await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd));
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
        const [markdown, attachmentsAPI, imagesAPI] = cachedNotes
          ? [
              null,
              needsAttachments ? note.attachments : null,
              needsImages ? note.images : null,
            ]
          : await Promise.all([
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
        if (needsVideos && (cachedNotes || markdown)) {
          items = items.concat(
            cachedNotes
              ? note.videos.map((v) => ({ ...v, type: "Video" }))
              : mapVideoItems(markdown)
          );
        }
        if (needsLinks && (cachedNotes || markdown)) {
          items = items.concat(
            cachedNotes
              ? note.links.map((l) => ({
                  ...l,
                  format: l.url.split("/").pop() || null,
                  type: "Link",
                }))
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
        }
      } catch (err) {
        console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
      }
    }

    const outputContent = outputParts.join("");
    const timestamp = getCurrentDateTime();
    const { YYMMDD, HHMMSS } = timestamp;
    const filename = DOWNLOAD_FILENAME_MAP[dwFormat];

    if (filename && outputContent.length > 0) {
      const fileBody =
        dwFormat === "download_html"
          ? buildHtmlExport(outputContent)
          : outputContent;
      await downloadTextFile(fileBody, filename, timestamp, app);
    } else if (outputContent.length === 0) {
      await app.alert("No matching media items were found to export.");
    }

    const auditReport = `
- **Media Manager Option:** Download!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; Download Format: ${dwFormat}; **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
  } catch (err) {
    console.error("[Media Manager] Download export failed:", err);
    await app.alert(`Failed to export media: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}
