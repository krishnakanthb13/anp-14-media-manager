import { UUID_REGEX } from "../constants.js";
import { getCurrentDateTime } from "../utils/index.js";
import {
  getAttachmentURLByUUID,
  logAuditEntry,
  triggerAttachmentDownload,
} from "../api/index.js";

/**
 * Handles the link context-menu action to download an Amplenote attachment by UUID.
 * @param {object} app
 * @param {{ href?: string }} link
 * @returns {Promise<void>}
 */
export async function runLinkDownload(app, link) {
  const href = link?.href;

  if (href && UUID_REGEX.test(href)) {
    try {
      const attachmentURL = await getAttachmentURLByUUID(app, href);
      triggerAttachmentDownload(attachmentURL);
      await app.alert("Your file has been downloaded.");
    } catch (err) {
      console.error(`Failed to download attachment ${href}:`, err);
      await app.alert("Unable to download this attachment.");
    }
  } else {
    await app.alert("Link doesn't have any valid UUID attachments pattern");
  }

  const { YYMMDD, HHMMSS } = getCurrentDateTime();
  const auditReport = `
- **Media Manager Option:** File Download!. Link Details: \`attachment://${href ?? ""}\`, **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
}
