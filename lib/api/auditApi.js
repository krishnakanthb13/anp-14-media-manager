import {
  AUDIT_NOTE_NAME,
  AUDIT_SETTING_KEY,
  REPORT_TAG,
} from "../constants.js";

/**
 * Appends an audit entry to the end of the plugin's persistent audit note,
 * creating the note if needed. Existence lookup failures do not abort logging.
 * @param {object} app
 * @param {string} auditReport
 * @returns {Promise<void>}
 */
export async function logAuditEntry(app, auditReport) {
  try {
    let auditNoteUUID = await app.settings?.[AUDIT_SETTING_KEY];

    if (auditNoteUUID && typeof app.findNote === "function") {
      try {
        const existing = await app.findNote({ uuid: auditNoteUUID });
        if (!existing) {
          console.warn(
            `[Media Manager] Stored audit note UUID "${auditNoteUUID}" did not resolve; recreating.`
          );
          auditNoteUUID = null;
        }
      } catch (lookupErr) {
        console.warn(
          `[Media Manager] Audit note lookup failed for "${auditNoteUUID}"; attempting to append anyway.`,
          lookupErr
        );
      }
    }

    if (!auditNoteUUID) {
      auditNoteUUID = await app.createNote(AUDIT_NOTE_NAME, REPORT_TAG);
      await app.setSetting(AUDIT_SETTING_KEY, auditNoteUUID);
    }

    await app.insertNoteContent({ uuid: auditNoteUUID }, auditReport, {
      atEnd: true,
    });
  } catch (err) {
    console.error("Failed to write Media Manager audit log:", err);
  }
}
