import {
  CANCEL_MESSAGE,
  MISSING_SELECTION_MESSAGE,
  REPORT_PROMPT_CONFIG,
  REPORT_TAG,
} from "../constants.js";
import {
  countAttachmentsByExtension,
  countImagesByExtension,
  countVideosByFormat,
  extractExternalLinks,
  extractVideos,
  getCurrentDateTime,
  splitImagesByHost,
} from "../utils/index.js";
import {
  buildAttachmentsReportFooter,
  buildAttachmentsReportHeader,
  buildAttachmentsReportRow,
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
} from "../api/index.js";

/**
 * Generates a summary count report note for the selected tags and media type.
 * @param {object} app
 * @returns {Promise<void>}
 */
export async function runReport(app) {
  const result = await app.prompt(
    REPORT_PROMPT_CONFIG.title,
    REPORT_PROMPT_CONFIG.options
  );

  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }

  const [tagNamesOr, tagNamesAnd, objectType] = result;

  if (!objectType) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }

  const notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  const reportParts = [];

  if (objectType === "basic") {
    reportParts.push(buildBasicReportHeader(tagNamesAnd, tagNamesOr));

    for (const note of notes) {
      try {
        const [markdown, attachmentsAPI, imagesAPI] = await Promise.all([
          getNoteContentByUUID(app, note.uuid),
          getNoteAttachmentsByUUID(app, note.uuid),
          getNoteImagesByUUID(app, note.uuid),
        ]);
        const { ampleNoteImages, nonAmpleNoteImages } =
          splitImagesByHost(imagesAPI);
        const ampleNoteVideos = extractVideos(markdown);
        const links = extractExternalLinks(markdown);

        if (
          attachmentsAPI.length > 0 ||
          imagesAPI.length > 0 ||
          ampleNoteImages.length > 0 ||
          nonAmpleNoteImages.length > 0 ||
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

    for (const note of notes) {
      try {
        const attachmentsAPI = await getNoteAttachmentsByUUID(app, note.uuid);
        const counts = countAttachmentsByExtension(attachmentsAPI);

        if (
          counts.xlsx.length > 0 ||
          counts.xls.length > 0 ||
          counts.docx.length > 0 ||
          counts.doc.length > 0 ||
          counts.pptx.length > 0 ||
          counts.ppt.length > 0 ||
          counts.pdf.length > 0
        ) {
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

    for (const note of notes) {
      try {
        const imagesAPI = await getNoteImagesByUUID(app, note.uuid);
        const counts = countImagesByExtension(imagesAPI);

        if (
          counts.jpg.length > 0 ||
          counts.png.length > 0 ||
          counts.gif.length > 0 ||
          counts.bmp.length > 0 ||
          counts.others.length > 0
        ) {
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

    for (const note of notes) {
      try {
        const markdown = await getNoteContentByUUID(app, note.uuid);
        const ampleNoteVideos = extractVideos(markdown);
        const counts = countVideosByFormat(ampleNoteVideos);

        if (
          counts.mp4.length > 0 ||
          counts.mov.length > 0 ||
          counts.mpg.length > 0 ||
          counts.webm.length > 0
        ) {
          reportParts.push(buildVideosReportRow(note, counts));
        }
      } catch (err) {
        console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
      }
    }

    reportParts.push(buildVideosReportFooter());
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

  const auditReport = `
- **Media Manager Option:** Report!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
  await navigateToNote(app, noteUUID);
}
