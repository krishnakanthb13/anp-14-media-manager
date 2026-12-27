import { jest } from "@jest/globals";
import plugin from "../media-manager.js";
import { CANCEL_MESSAGE, MISSING_SELECTION_MESSAGE } from "../lib/constants.js";

const createMockApp = (overrides = {}) => ({
  prompt: jest.fn().mockResolvedValue(null),
  alert: jest.fn().mockResolvedValue(undefined),
  filterNotes: jest.fn().mockResolvedValue([]),
  getNoteContent: jest.fn().mockResolvedValue(""),
  getNoteAttachments: jest.fn().mockResolvedValue([]),
  getNoteImages: jest.fn().mockResolvedValue([]),
  getAttachmentURL: jest.fn().mockResolvedValue("https://example.com/dl"),
  createNote: jest.fn().mockResolvedValue("report-uuid"),
  replaceNoteContent: jest.fn().mockResolvedValue(undefined),
  insertNoteContent: jest.fn().mockResolvedValue(undefined),
  setSetting: jest.fn().mockResolvedValue(undefined),
  navigate: jest.fn().mockResolvedValue(undefined),
  settings: { "Media_Manager_Audit_UUID [Do not Edit!]": "audit-uuid" },
  ...overrides,
});

describe("media-manager plugin entry — Structure", () => {
  it("exposes Report!, Lists!, Download! appOptions and linkOption.Download", () => {
    expect(typeof plugin.appOption["Report!"]).toBe("function");
    expect(typeof plugin.appOption["Lists!"]).toBe("function");
    expect(typeof plugin.appOption["Download!"]).toBe("function");
    expect(typeof plugin.linkOption.Download).toBe("function");
  });
});

describe("feature prompt cancellation — Regression", () => {
  it("alerts cancel message without throwing when prompt returns null", async () => {
    const app = createMockApp({ prompt: jest.fn().mockResolvedValue(null) });

    await expect(plugin.appOption["Report!"](app)).resolves.toBeUndefined();
    await expect(plugin.appOption["Lists!"](app)).resolves.toBeUndefined();
    await expect(plugin.appOption["Download!"](app)).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledTimes(3);
    expect(app.alert).toHaveBeenCalledWith(CANCEL_MESSAGE);
  });

  it("alerts missing selection when objectType is empty", async () => {
    const app = createMockApp({
      prompt: jest.fn().mockResolvedValue(["", "", ""]),
    });

    await plugin.appOption["Report!"](app);
    expect(app.alert).toHaveBeenCalledWith(MISSING_SELECTION_MESSAGE);
  });
});

describe("runDownload — Performance Regression", () => {
  it("skips getNoteContent when only attachments are selected", async () => {
    const originalDocument = global.document;
    const originalURL = global.URL;
    const anchor = { href: "", download: "", click: jest.fn() };
    global.document = {
      createElement: jest.fn(() => anchor),
      body: { appendChild: jest.fn(), removeChild: jest.fn() },
    };
    global.URL = {
      createObjectURL: jest.fn(() => "blob:mock"),
      revokeObjectURL: jest.fn(),
    };

    try {
      const app = createMockApp({
        prompt: jest
          .fn()
          .mockResolvedValue(["", "", "all-attachments", "download_md"]),
        filterNotes: jest
          .fn()
          .mockResolvedValue([{ uuid: "n1", name: "Note 1", tags: [] }]),
        getNoteAttachments: jest
          .fn()
          .mockResolvedValue([{ name: "file.pdf", uuid: "att-1" }]),
      });

      await plugin.appOption["Download!"](app);
      expect(app.getNoteContent).not.toHaveBeenCalled();
      expect(anchor.click).toHaveBeenCalled();
      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");
    } finally {
      global.document = originalDocument;
      global.URL = originalURL;
    }
  });
});

describe("linkOption.Download — Happy Path & Error Handling", () => {
  it("alerts error message when link href is not a valid UUID", async () => {
    const app = createMockApp();
    await plugin.linkOption.Download(app, { href: "not-a-uuid" });
    expect(app.getAttachmentURL).not.toHaveBeenCalled();
    expect(app.alert).toHaveBeenCalledWith(
      "Link doesn't have any valid UUID attachments pattern"
    );
  });

  it("downloads attachment when link href is a valid UUID", async () => {
    const originalDocument = global.document;
    const anchor = { href: "", download: "", click: jest.fn() };
    global.document = {
      createElement: jest.fn(() => anchor),
      body: { appendChild: jest.fn(), removeChild: jest.fn() },
    };

    try {
      const app = createMockApp();
      await plugin.linkOption.Download(app, {
        href: "12345678-1234-1234-1234-123456789abc",
      });
      expect(app.getAttachmentURL).toHaveBeenCalledWith(
        "12345678-1234-1234-1234-123456789abc"
      );
      expect(anchor.click).toHaveBeenCalled();
      expect(app.alert).toHaveBeenCalledWith("Your file has been downloaded.");
    } finally {
      global.document = originalDocument;
    }
  });
});

describe("legacy error handling & empty-export guards — Regression", () => {
  it("alerts user when runDownload finds no matching media items", async () => {
    const app = createMockApp({
      prompt: jest
        .fn()
        .mockResolvedValue(["", "", "all-attachments", "download_json"]),
      filterNotes: jest.fn().mockResolvedValue([]),
    });

    await plugin.appOption["Download!"](app);
    expect(app.alert).toHaveBeenCalledWith(
      "No matching media items were found to export."
    );
  });

  it("alerts user without throwing when runReport prompt rejects", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = createMockApp({
      prompt: jest.fn().mockRejectedValue(new Error("prompt boom")),
    });

    await expect(plugin.appOption["Report!"](app)).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith(
      "Failed to open Report prompt: prompt boom"
    );
    errSpy.mockRestore();
  });

  it("classifies uppercase query-string images once and not under Other in runLists", async () => {
    const app = createMockApp({
      prompt: jest.fn().mockResolvedValue(["", "", "all-images"]),
      filterNotes: jest
        .fn()
        .mockResolvedValue([{ uuid: "n1", name: "Pic Note", tags: ["art"] }]),
      getNoteImages: jest
        .fn()
        .mockResolvedValue([{ src: "https://images.amplenote.com/HERO.JPG?w=400" }]),
    });

    await plugin.appOption["Lists!"](app);
    const written = app.replaceNoteContent.mock.calls[0][1];
    expect(written).toContain("### File Type: JPG");
    expect(written).not.toContain("### File Type: Other");
  });
});
