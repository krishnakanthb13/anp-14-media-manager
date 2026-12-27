import { UUID_REGEX } from "../constants.js";
import { cleanDisplayText, getCurrentDateTime } from "../utils/index.js";
import {
  getAttachmentURLByUUID,
  logAuditEntry,
  saveRemoteUrlViaHost,
  triggerAttachmentDownload,
} from "../api/index.js";

/**
 * Handles the link context-menu action to download an Amplenote attachment by UUID.
 * Uses Amplenote's CORS proxy + `app.saveFile` when available, with anchor fallback.
 * @param {object} app
 * @param {{ href?: string, description?: string, text?: string }} link
 * @returns {Promise<void>}
 */
export async function runLinkDownload(app, link) {
  const href = link?.href;
  let outcome = "Invalid UUID";

  if (href && UUID_REGEX.test(href)) {
    try {
      const attachmentURL = await getAttachmentURLByUUID(app, href);
      const urlName = (() => {
        try {
          return new URL(attachmentURL).pathname.split("/").pop() || "";
        } catch {
          return "";
        }
      })();
      const filename =
        cleanDisplayText(link?.description || link?.text || urlName || href, {
          decodeUrl: true,
          stripInlineMarkdown: false,
        }) || href;

      const saved = await saveRemoteUrlViaHost(app, attachmentURL, filename);
      if (saved.ok) {
        outcome = "Downloaded";
        await app.alert(`Your file has been downloaded: ${saved.filename}`);
      } else if (typeof app?.saveFile !== "function") {
        outcome = "Anchor fallback";
        triggerAttachmentDownload(attachmentURL);
        await app.alert("Your file has been downloaded.");
      } else {
        outcome = `Failed: ${saved.reason}`;
        await app.alert(`Unable to download this attachment: ${saved.reason}`);
      }
    } catch (err) {
      outcome = "Error";
      console.error(`Failed to download attachment ${href}:`, err);
      await app.alert("Unable to download this attachment.");
    }
  } else {
    await app.alert("Link doesn't have any valid UUID attachments pattern");
  }

  const { YYMMDD, HHMMSS } = getCurrentDateTime();
  const auditReport = `
- **Media Manager Option:** File Download!. Link Details: \`attachment://${href ?? ""}\`, **Status:** ${outcome}, **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
}
