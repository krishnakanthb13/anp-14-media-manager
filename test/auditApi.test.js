import { jest } from "@jest/globals";
import { logAuditEntry } from "../lib/api/auditApi.js";
import { AUDIT_NOTE_NAME, AUDIT_SETTING_KEY, REPORT_TAG } from "../lib/constants.js";

describe("logAuditEntry — Happy Path", () => {
  it("appends to existing audit note when UUID setting exists", async () => {
    const app = {
      settings: { [AUDIT_SETTING_KEY]: "audit-existing" },
      createNote: jest.fn(),
      setSetting: jest.fn(),
      insertNoteContent: jest.fn().mockResolvedValue(undefined),
    };

    await logAuditEntry(app, "- entry\n");
    expect(app.createNote).not.toHaveBeenCalled();
    expect(app.insertNoteContent).toHaveBeenCalledWith(
      { uuid: "audit-existing" },
      "- entry\n",
      { atEnd: true }
    );
  });

  it("creates audit note and saves UUID setting when missing", async () => {
    const app = {
      settings: {},
      createNote: jest.fn().mockResolvedValue("audit-new"),
      setSetting: jest.fn().mockResolvedValue(undefined),
      insertNoteContent: jest.fn().mockResolvedValue(undefined),
    };

    await logAuditEntry(app, "- first\n");
    expect(app.createNote).toHaveBeenCalledWith(AUDIT_NOTE_NAME, REPORT_TAG);
    expect(app.setSetting).toHaveBeenCalledWith(AUDIT_SETTING_KEY, "audit-new");
    expect(app.insertNoteContent).toHaveBeenCalledWith(
      { uuid: "audit-new" },
      "- first\n",
      { atEnd: true }
    );
  });

  it("still appends when the stored UUID lookup throws", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    const app = {
      settings: { [AUDIT_SETTING_KEY]: "audit-existing" },
      findNote: jest.fn().mockRejectedValue(new Error("lookup failed")),
      createNote: jest.fn(),
      insertNoteContent: jest.fn().mockResolvedValue(undefined),
    };

    await logAuditEntry(app, "- retry\n");
    expect(app.createNote).not.toHaveBeenCalled();
    expect(app.insertNoteContent).toHaveBeenCalledWith(
      { uuid: "audit-existing" },
      "- retry\n",
      { atEnd: true }
    );
    warnSpy.mockRestore();
  });
});

describe("logAuditEntry — Error Handling", () => {
  it("logs error without throwing when insertNoteContent fails", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = {
      settings: { [AUDIT_SETTING_KEY]: "audit-existing" },
      insertNoteContent: jest.fn().mockRejectedValue(new Error("fail")),
    };

    await expect(logAuditEntry(app, "- entry\n")).resolves.toBeUndefined();
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });
});
