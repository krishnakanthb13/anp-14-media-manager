import { jest } from "@jest/globals";
import {
  createReportNote,
  fetchFilteredNotes,
  getAttachmentURLByUUID,
  getNoteAttachmentsByUUID,
  getNoteContentByUUID,
  getNoteImagesByUUID,
  isValidUuid,
  navigateToNote,
  scanNotesMedia,
} from "../lib/api/notesApi.js";

const createMockApp = (overrides = {}) => ({
  filterNotes: jest.fn().mockResolvedValue([]),
  createNote: jest.fn().mockResolvedValue("new-uuid"),
  replaceNoteContent: jest.fn().mockResolvedValue(undefined),
  navigate: jest.fn().mockResolvedValue(undefined),
  getNoteContent: jest.fn().mockResolvedValue("content"),
  getNoteAttachments: jest.fn().mockResolvedValue([]),
  getNoteImages: jest.fn().mockResolvedValue([]),
  getAttachmentURL: jest.fn().mockResolvedValue("https://example.com/file"),
  ...overrides,
});

describe("fetchFilteredNotes — Happy Path & Regression", () => {
  it("queries ^vault when no tags are provided", async () => {
    const app = createMockApp({
      filterNotes: jest.fn().mockResolvedValue([
        { uuid: "2", name: "Beta" },
        { uuid: "1", name: "alpha" },
      ]),
    });

    const notes = await fetchFilteredNotes(app, "", "");
    expect(app.filterNotes).toHaveBeenCalledWith({ group: "^vault" });
    expect(notes.map((n) => n.uuid)).toEqual(["1", "2"]);
  });

  it("deduplicates notes by UUID across OR/AND queries (object reference regression)", async () => {
    const app = createMockApp({
      filterNotes: jest
        .fn()
        .mockResolvedValueOnce([{ uuid: "dup", name: "Shared" }])
        .mockResolvedValueOnce([{ uuid: "dup", name: "Shared" }]),
    });

    const notes = await fetchFilteredNotes(app, "tagA", "tagB");
    expect(notes).toHaveLength(1);
    expect(notes[0].uuid).toBe("dup");
  });
});

describe("notesApi wrappers — Error Handling", () => {
  it("throws descriptive error when noteUUID is missing", async () => {
    const app = createMockApp();
    await expect(getNoteContentByUUID(app, "")).rejects.toThrow(
      "Invalid noteUUID"
    );
    await expect(getNoteAttachmentsByUUID(app, null)).rejects.toThrow(
      "Invalid noteUUID"
    );
    await expect(getNoteImagesByUUID(app, undefined)).rejects.toThrow(
      "Invalid noteUUID"
    );
    await expect(navigateToNote(app, "")).rejects.toThrow("Invalid noteUUID");
    await expect(getAttachmentURLByUUID(app, "")).rejects.toThrow(
      "Invalid attachmentUUID"
    );
  });

  it("propagates errors from createReportNote", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = createMockApp({
      createNote: jest.fn().mockRejectedValue(new Error("boom")),
    });

    await expect(createReportNote(app, "Report", [], "body")).rejects.toThrow(
      "boom"
    );
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it("rejects identifiers containing path characters", async () => {
    const app = createMockApp();
    await expect(getNoteContentByUUID(app, "../evil")).rejects.toThrow(
      "Invalid noteUUID"
    );
    await expect(navigateToNote(app, "a/b")).rejects.toThrow("Invalid noteUUID");
  });

  it("normalizes null attachment/image API results to arrays", async () => {
    const app = createMockApp({
      getNoteAttachments: jest.fn().mockResolvedValue(null),
      getNoteImages: jest.fn().mockResolvedValue(null),
    });
    await expect(getNoteAttachmentsByUUID(app, "n1")).resolves.toEqual([]);
    await expect(getNoteImagesByUUID(app, "n1")).resolves.toEqual([]);
  });
});

describe("scanNotesMedia — resilience & integrity", () => {
  it("keeps partial media when one source rejects and skips UUID-less attachments", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = createMockApp({
      filterNotes: jest
        .fn()
        .mockResolvedValue([
          { uuid: "n1", name: "Note", tags: ["work"], created: "2026-01-15T10:30:00Z" },
        ]),
      getNoteContent: jest
        .fn()
        .mockResolvedValue("[Site](https://example.com/doc.pdf)"),
      getNoteAttachments: jest
        .fn()
        .mockResolvedValue([
          { name: "no-uuid.pdf" },
          { name: "valid.pdf", uuid: "att-1" },
        ]),
      getNoteImages: jest.fn().mockRejectedValue(new Error("images failed")),
    });

    const res = await scanNotesMedia(app);
    expect(res.failedCount).toBe(0);
    expect(res.items.map((item) => item.type).sort()).toEqual([
      "Attachment",
      "Link",
    ]);
    expect(res.items.find((i) => i.type === "Attachment").uuid).toBe("att-1");
    expect(res.items.find((i) => i.type === "Link").format).toBe("pdf");
    expect(res.items[0].created).toBe("2026-01-15T10:30:00Z");
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
    errSpy.mockRestore();
  });

  it("counts a note as failed only when every source rejects", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = createMockApp({
      filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Note" }]),
      getNoteContent: jest.fn().mockRejectedValue(new Error("md")),
      getNoteAttachments: jest.fn().mockRejectedValue(new Error("att")),
      getNoteImages: jest.fn().mockRejectedValue(new Error("img")),
    });
    const res = await scanNotesMedia(app);
    expect(res.failedCount).toBe(1);
    expect(res.items).toEqual([]);
    errSpy.mockRestore();
  });
});

describe("isValidUuid — validation", () => {
  it("accepts standard and local- note UUIDs and rejects malformed values", () => {
    const uuid = "12345678-1234-1234-1234-123456789abc";
    expect(isValidUuid(uuid)).toBe(true);
    expect(isValidUuid("local-" + uuid, { allowLocal: true })).toBe(true);
    expect(isValidUuid("local-" + uuid, { allowLocal: false })).toBe(false);
    expect(isValidUuid("../evil")).toBe(false);
    expect(isValidUuid(123)).toBe(false);
  });
});
