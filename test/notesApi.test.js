import { jest } from "@jest/globals";
import {
  createReportNote,
  fetchFilteredNotes,
  getAttachmentURLByUUID,
  getNoteAttachmentsByUUID,
  getNoteContentByUUID,
  getNoteImagesByUUID,
  navigateToNote,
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
});
