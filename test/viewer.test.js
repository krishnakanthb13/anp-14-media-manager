import { jest } from "@jest/globals";
import plugin from "../media-manager.js";
import {
  clearMediaCache,
  loadMediaCache,
  stripCodeContent,
  extractVideos,
  extractExternalLinks,
  countAttachmentsByExtension,
  countImagesByExtension,
} from "../lib/utils/index.js";
import {
  fetchFilteredNotes,
  scanNotesMedia,
} from "../lib/api/notesApi.js";
import {
  handleMediaEmbedCall,
  openMediaViewerFullScreen,
  renderMediaEmbed,
} from "../lib/features/viewer.js";
import { buildMediaViewerHtml } from "../lib/ui/mediaViewerBuilder.js";

const NOTE_UUID = "11111111-1111-1111-1111-111111111111";
const ATT_UUID = "22222222-2222-2222-2222-222222222222";

function createMockApp(overrides = {}) {
  return {
    settings: {},
    context: { pluginUUID: "plugin-123", setStatus: jest.fn() },
    openEmbed: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(undefined),
    alert: jest.fn().mockResolvedValue(undefined),
    createNote: jest.fn().mockResolvedValue("audit-uuid"),
    setSetting: jest.fn().mockResolvedValue(undefined),
    insertNoteContent: jest.fn().mockResolvedValue(undefined),
    findNote: jest.fn().mockResolvedValue({
      uuid: NOTE_UUID,
      name: "Demo Note",
      tags: ["work/media"],
      created: 1700000000000,
      updated: 1700000100000,
    }),
    filterNotes: jest.fn().mockResolvedValue([
      {
        uuid: NOTE_UUID,
        name: "Demo Note",
        tags: ["work/media"],
        created: 1700000000000,
        updated: 1700000100000,
      },
    ]),
    getNoteContent: jest
      .fn()
      .mockResolvedValue(
        "![Vid](https://images.amplenote.com/clip.mp4)\n[Site](https://example.com/doc.pdf)\n```\n[Ignored](https://ignored.example)\n```"
      ),
    getNoteAttachments: jest
      .fn()
      .mockResolvedValue([{ name: "Report.PDF", uuid: ATT_UUID }]),
    getNoteImages: jest
      .fn()
      .mockResolvedValue([{ src: "https://images.amplenote.com/pic.PNG" }]),
    getAttachmentURL: jest.fn().mockResolvedValue("https://signed.example/Report.PDF"),
    ...overrides,
  };
}

describe("Plugin exports", () => {
  it("exposes Viewer! (Full Screen), renderEmbed, and onEmbedCall", () => {
    expect(typeof plugin.appOption["Viewer! (Full Screen)"]).toBe("function");
    expect(typeof plugin.renderEmbed).toBe("function");
    expect(typeof plugin.onEmbedCall).toBe("function");
  });
});

describe("Code-safe extraction & case-insensitive legacy improvements", () => {
  it("strips fenced code blocks and inline code spans", () => {
    const md = [
      "Real [A](https://a.example)",
      "```md",
      "[Fake](https://fake.example)",
      "![FakeVid](https://images.amplenote.com/fake.mp4)",
      "```",
      "Inline `[Inline](https://inline.example)` end",
      "![RealVid](https://images.amplenote.com/real.MP4)",
    ].join("\n");

    expect(stripCodeContent(md)).not.toContain("fake.example");
    expect(extractExternalLinks(md)).toEqual([
      { name: "A", url: "https://a.example" },
    ]);
    expect(extractVideos(md)).toEqual([
      {
        name: "RealVid",
        url: "https://images.amplenote.com/real.MP4",
        format: "mp4",
      },
    ]);
  });

  it("matches uppercase extensions in counters", () => {
    expect(countAttachmentsByExtension([{ name: "DOC.PDF" }]).pdf).toHaveLength(1);
    expect(
      countImagesByExtension([{ src: "https://example.com/PIC.JPG?v=1" }]).jpg
    ).toHaveLength(1);
  });

  it("intersects AND tags properly in fetchFilteredNotes", async () => {
    const app = createMockApp({
      filterNotes: jest
        .fn()
        .mockResolvedValueOnce([
          { uuid: "n1", name: "One" },
          { uuid: "n2", name: "Two" },
        ])
        .mockResolvedValueOnce([
          { uuid: "n2", name: "Two" },
          { uuid: "n3", name: "Three" },
        ]),
    });

    const notes = await fetchFilteredNotes(app, "", "tagA,tagB");
    expect(notes.map((n) => n.uuid)).toEqual(["n2"]);
  });
});

describe("scanNotesMedia", () => {
  it("collects all legacy media types with full metadata", async () => {
    const app = createMockApp();
    const { items, noteCount, failedCount } = await scanNotesMedia(app);
    expect(noteCount).toBe(1);
    expect(failedCount).toBe(0);
    expect(items.map((i) => i.type).sort()).toEqual([
      "Attachment",
      "Image",
      "Link",
      "Video",
    ]);
    const att = items.find((i) => i.type === "Attachment");
    expect(att.uuid).toBe(ATT_UUID);
    expect(att.format).toBe("pdf");
    expect(att.tagsList).toEqual(["work/media"]);
  });
});

describe("buildMediaViewerHtml", () => {
  it("escapes script-breaking characters and includes viewer UI elements", () => {
    const html = buildMediaViewerHtml(
      [
        {
          name: "</script><img src=x onerror=alert(1)>",
          type: "Link",
          url: "https://example.com",
          noteName: "Note A",
          tagsList: ["alpha/beta"],
        },
      ],
      { isEmbed: true, loadMode: "cache", refreshedAt: "2026-12-27T10:00:00.000Z" }
    );
    expect(html).not.toContain("</script><img");
    expect(html).toContain("\\u003c/script\\u003e");
    expect(html).toContain("id=\"viewer-stage\"");
    expect(html).toContain("id=\"info-card\"");
    expect(html).toContain("id=\"pills-wrap\"");
    expect(html).toContain("id=\"tag-tree\"");
    expect(html).toContain("id=\"help-modal\"");
    expect(html).toContain("id=\"status-modal\"");

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).toBeTruthy();
    expect(() => new Function(scriptMatch[1])).not.toThrow();
    expect(scriptMatch[1]).toContain("window.callAmplenotePlugin");
    expect(scriptMatch[1]).not.toContain("window.callEmbed");
    expect(scriptMatch[1]).toContain("COPY_ICON_PATHS");
    expect(scriptMatch[1]).toContain("&#(\\d+);");
    expect(html).toContain('data-type="Audio"');
    expect(html).toContain("pill-dot t-audio");
    expect(scriptMatch[1]).toContain("function isAudioItem(");
    expect(scriptMatch[1]).toContain("function itemMatchesMediaType(");
    expect(html).toContain('id="btn-yt-filter"');
    expect(scriptMatch[1]).toContain("function parseYouTubeEmbed(");
    expect(scriptMatch[1]).toContain("https://www.youtube-nocookie.com/embed/");
  });
});

describe("viewer feature & embed RPCs", () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage"
  );

  beforeEach(() => {
    const store = new Map();
    Object.defineProperty(globalThis, "localStorage", {
      value: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
        clear: () => store.clear(),
      },
      configurable: true,
      writable: true,
    });
    clearMediaCache();
  });

  afterAll(() => {
    if (originalDescriptor) {
      Object.defineProperty(globalThis, "localStorage", originalDescriptor);
    } else {
      delete globalThis.localStorage;
    }
  });

  it("opens full screen viewer via app.openEmbed", async () => {
    const app = createMockApp();
    await openMediaViewerFullScreen(app);
    expect(app.openEmbed).toHaveBeenCalledWith({ view: "fullscreen" });
    expect(app.insertNoteContent).toHaveBeenCalled();
  });

  it("renders from scan on cold start and from cache on subsequent call", async () => {
    const app = createMockApp();
    const first = await renderMediaEmbed(app);
    expect(first).toContain('"loadMode":"scan"');
    expect(app.filterNotes).toHaveBeenCalledTimes(1);

    const second = await renderMediaEmbed(app);
    expect(second).toContain('"loadMode":"cache"');
    expect(app.filterNotes).toHaveBeenCalledTimes(1);
  });

  it("handles refresh, clearCache, openNote, and getAttachmentUrl RPCs", async () => {
    const app = createMockApp();
    const refreshed = await handleMediaEmbedCall(app, "refresh");
    expect(refreshed.items).toHaveLength(4);
    expect(refreshed.noteCount).toBe(1);

    const att = await handleMediaEmbedCall(app, "getAttachmentUrl", ATT_UUID);
    expect(att).toEqual({ url: "https://signed.example/Report.PDF" });

    await handleMediaEmbedCall(app, "openNote", NOTE_UUID);
    expect(app.navigate).toHaveBeenCalledWith(
      `https://www.amplenote.com/notes/${NOTE_UUID}`
    );

    const cleared = await handleMediaEmbedCall(app, "clearCache");
    expect(cleared).toEqual({ ok: true });

    const unknown = await handleMediaEmbedCall(app, "doesNotExist");
    expect(unknown).toEqual({
      ok: false,
      reason: "Unknown action: doesNotExist",
    });
  });

  it("falls back to cached data when renderMediaEmbed scan throws", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const warmApp = createMockApp();
    await renderMediaEmbed(warmApp);

    const failingApp = createMockApp({
      filterNotes: jest.fn().mockRejectedValue(new Error("offline")),
    });
    const html = await renderMediaEmbed(failingApp, { refresh: true });
    expect(html).toContain('"loadMode":"cache"');
    errSpy.mockRestore();
  });

  it("does not emit outerHTML in buildMediaViewerHtml HTML export", () => {
    const html = buildMediaViewerHtml([], { isEmbed: true });
    expect(html).not.toContain("outerHTML");
    expect(html).toContain("escHtml");
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("downloads Amplenote images and attachments via cors-proxy and app.saveFile", async () => {
    const origFetch = globalThis.fetch;
    const mockBlob = new Blob(["abc"], { type: "application/pdf" });
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      blob: jest.fn().mockResolvedValue(mockBlob),
    });
    globalThis.fetch = fetchMock;

    try {
      const app = createMockApp({
        getAttachmentURL: jest
          .fn()
          .mockResolvedValue(
            "https://ample-attachments.s3.us-west-2.amazonaws.com/note/file.pdf?sig=1"
          ),
        saveFile: jest.fn().mockResolvedValue(undefined),
      });

      const attRes = await handleMediaEmbedCall(app, "downloadMedia", {
        type: "Attachment",
        uuid: ATT_UUID,
        name: "Report:Q1.pdf",
      });
      expect(app.getAttachmentURL).toHaveBeenCalledWith(ATT_UUID);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://plugins.amplenote.com/cors-proxy?apiurl=" +
          encodeURIComponent(
            "https://ample-attachments.s3.us-west-2.amazonaws.com/note/file.pdf?sig=1"
          )
      );
      expect(app.saveFile).toHaveBeenCalledWith(mockBlob, "Report_Q1.pdf");
      expect(attRes).toEqual({
        ok: true,
        filename: "Report_Q1.pdf",
        size: 3,
        method: "saveFile",
      });

      const imgRes = await handleMediaEmbedCall(app, "downloadMedia", {
        type: "Image",
        url: "https://images.amplenote.com/user/pic.png",
        name: "pic.png",
      });
      expect(fetchMock).toHaveBeenLastCalledWith(
        "https://plugins.amplenote.com/cors-proxy?apiurl=" +
          encodeURIComponent("https://images.amplenote.com/user/pic.png")
      );
      expect(imgRes.ok).toBe(true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("preserves scope on refresh and does not overwrite the global cache", async () => {
    const app = createMockApp();
    const res = await handleMediaEmbedCall(app, "refresh", {
      noteUuid: NOTE_UUID,
      tagNamesOr: "",
      tagNamesAnd: "",
    });
    expect(res.scoped).toBe(true);
    expect(res.items).toHaveLength(4);
    expect(app.findNote).toHaveBeenCalledWith({ uuid: NOTE_UUID });
    expect(app.filterNotes).not.toHaveBeenCalled();
    expect(loadMediaCache()).toBeNull();
  });

  it("rejects invalid UUID payloads in embed RPCs", async () => {
    const app = createMockApp();
    expect(
      await handleMediaEmbedCall(app, "refresh", { noteUuid: "../evil" })
    ).toEqual({ ok: false, reason: "Invalid note UUID." });
    expect(await handleMediaEmbedCall(app, "openNote", "not-a-uuid")).toEqual({
      ok: false,
      reason: "Invalid note UUID.",
    });
    await expect(
      handleMediaEmbedCall(app, "getAttachmentUrl", "att-123")
    ).rejects.toThrow("Invalid attachment UUID.");
    const badDownload = await handleMediaEmbedCall(app, "downloadMedia", {
      type: "Attachment",
      uuid: "att-123",
      name: "x.pdf",
    });
    expect(badDownload.ok).toBe(false);
    expect(app.getAttachmentURL).not.toHaveBeenCalled();
  });

  it("sanitizes export filenames before calling app.saveFile", async () => {
    const app = createMockApp({
      saveFile: jest.fn().mockResolvedValue(undefined),
    });
    const res = await handleMediaEmbedCall(app, "saveExportFile", {
      content: "hello",
      filename: "../../CON.txt",
      mime: "text/plain",
    });
    expect(res.ok).toBe(true);
    expect(app.saveFile.mock.calls[0][1]).not.toContain("..");
    expect(app.saveFile.mock.calls[0][1]).not.toContain("/");
    expect(app.saveFile.mock.calls[0][1]).not.toBe("CON.txt");
  });
});
