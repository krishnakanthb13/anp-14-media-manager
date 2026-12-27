import {
  ATTACHMENT_FILE_TYPES,
  CANCEL_MESSAGE,
  HORIZONTAL_LINE,
  IMAGE_FILE_TYPES,
  LIST_PROMPT_CONFIG,
  MISSING_SELECTION_MESSAGE,
  REPORT_TAG,
  VIDEO_FILE_TYPES,
} from "../constants.js";
import {
  extractExternalLinks,
  extractVideos,
  getCurrentDateTime,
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
} from "../api/index.js";

/**
 * Generates a document-style listing note of media items matching the selected tags and type.
 * @param {object} app
 * @returns {Promise<void>}
 */
export async function runLists(app) {
  const result = await app.prompt(
    LIST_PROMPT_CONFIG.title,
    LIST_PROMPT_CONFIG.options
  );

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

  const notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  const reportParts = [
    buildListHeader(objectType, listFormat, tagNamesAnd, tagNamesOr),
  ];

  if (objectType === "all-attachments") {
    for (const note of notes) {
      try {
        const attachmentsAPI = await getNoteAttachmentsByUUID(app, note.uuid);

        if (attachmentsAPI.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));

          ATTACHMENT_FILE_TYPES.forEach(({ type, ext }) => {
            const filteredAttachments = attachmentsAPI.filter((attachment) =>
              attachment.name.endsWith(ext)
            );

            if (filteredAttachments.length > 0) {
              const clickableLinks = filteredAttachments
                .map((link) => `[${link.name}](${link.uuid})`)
                .join("\n");
              reportParts.push(`### File Type: ${type}\n\n${clickableLinks}\n`);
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
        const imagesAPI = await getNoteImagesByUUID(app, note.uuid);

        if (imagesAPI.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));

          IMAGE_FILE_TYPES.forEach(({ type, ext }) => {
            const filteredAttachments = imagesAPI.filter((attachment) =>
              attachment.src.endsWith(ext)
            );

            if (filteredAttachments.length > 0) {
              const clickableLinks = filteredAttachments
                .map((link) => `[${link.src.split("/").pop()}](${link.src})`)
                .join("\n");
              reportParts.push(`### File Type: ${type}\n\n${clickableLinks}\n`);
            }
          });

          const otherAttachments = imagesAPI.filter(
            (attachment) =>
              !IMAGE_FILE_TYPES.some(({ ext }) => attachment.src.endsWith(ext))
          );

          if (otherAttachments.length > 0) {
            const clickableLinks = otherAttachments
              .map((link) => `[${link.src.split("/").pop()}](${link.src})`)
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
        const markdown = await getNoteContentByUUID(app, note.uuid);
        const ampleNoteVideos = extractVideos(markdown);

        if (ampleNoteVideos.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));

          VIDEO_FILE_TYPES.forEach(({ type, ext }) => {
            const filteredAttachments = ampleNoteVideos.filter((attachment) =>
              attachment.url.endsWith(ext)
            );

            if (filteredAttachments.length > 0) {
              const clickableLinks = filteredAttachments
                .map((link) => `[${link.name}](${link.url})`)
                .join("\n");
              reportParts.push(`### File Type: ${type}\n\n${clickableLinks}\n`);
            }
          });

          reportParts.push(`\n${HORIZONTAL_LINE}\n`);
        }
      } catch (err) {
        console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
      }
    }
  }

  if (objectType === "all-links") {
    for (const note of notes) {
      try {
        const markdown = await getNoteContentByUUID(app, note.uuid);
        const links = extractExternalLinks(markdown);

        if (links.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));
          const clickableLinks = links
            .map((link) => `[${link.name}](${link.url})`)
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

  const auditReport = `
- **Media Manager Option:** Lists!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
  await navigateToNote(app, noteUUID);
}
