import {
  countAttachmentsByExtension,
  countAudioByFormat,
  countImagesByExtension,
  countVideosByFormat,
  extractDownloadLinks,
  extractExternalLinks,
  extractVideos,
  extensionFromName,
  formatFromUrl,
  isAudioAttachment,
  mapAttachmentItems,
  mapImageItems,
  mapVideoItems,
  splitImagesByHost,
} from "../lib/utils/mediaExtractors.js";

describe("splitImagesByHost — Happy Path", () => {
  it("splits Amplenote-hosted and external images", () => {
    const images = [
      { src: "https://images.amplenote.com/abc.png" },
      { src: "https://IMAGES-DEV.AMPLENOTE.COM/dev.png" },
      { src: "https://example.com/photo.jpg" },
    ];
    const { ampleNoteImages, nonAmpleNoteImages } = splitImagesByHost(images);
    expect(ampleNoteImages).toHaveLength(2);
    expect(nonAmpleNoteImages).toHaveLength(1);
  });
});

describe("splitImagesByHost — Edge Cases", () => {
  it("handles an empty array", () => {
    const { ampleNoteImages, nonAmpleNoteImages } = splitImagesByHost([]);
    expect(ampleNoteImages).toEqual([]);
    expect(nonAmpleNoteImages).toEqual([]);
  });
});

describe("extractVideos & mapVideoItems — Happy Path", () => {
  const sampleMarkdown =
    "Check ![Demo](https://images.amplenote.com/demo.mp4) and ![Clip](https://images.amplenote.com/clip.webm)";

  it("extracts Amplenote-hosted videos with formats", () => {
    const videos = extractVideos(sampleMarkdown);
    expect(videos).toEqual([
      {
        name: "Demo",
        url: "https://images.amplenote.com/demo.mp4",
        format: "mp4",
      },
      {
        name: "Clip",
        url: "https://images.amplenote.com/clip.webm",
        format: "webm",
      },
    ]);
  });

  it("maps video items with type 'Video'", () => {
    const items = mapVideoItems(sampleMarkdown);
    expect(items[0].type).toBe("Video");
    expect(items[1].format).toBe("webm");
  });
});

describe("extractExternalLinks & extractDownloadLinks — Happy Path", () => {
  const markdown = [
    "[Google](https://google.com)",
    "[Doc](attachment://12345)",
    "[Img](https://images.amplenote.com/pic.png)",
    "[Note](https://www.amplenote.com/notes/abc)",
    "[File](https://example.com/report.pdf)",
  ].join("\n");

  it("excludes attachment, Amplenote image, and internal note links", () => {
    const links = extractExternalLinks(markdown);
    expect(links).toEqual([
      { name: "Google", url: "https://google.com" },
      { name: "File", url: "https://example.com/report.pdf" },
    ]);
  });

  it("attaches format and type metadata for download links", () => {
    const links = extractDownloadLinks(markdown);
    expect(links[1]).toEqual({
      name: "File",
      url: "https://example.com/report.pdf",
      format: "pdf",
      type: "Link",
    });
  });
});

describe("link parsing — image false positives, nested parens, titles, and schemes", () => {
  it("does not extract image markdown as links", () => {
    const md = "![Alt](https://example.com/pic.png) and [Real](https://example.com/page)";
    expect(extractExternalLinks(md)).toEqual([
      { name: "Real", url: "https://example.com/page" },
    ]);
  });

  it("keeps balanced parentheses in URLs", () => {
    const md = "[Wiki](https://en.wikipedia.org/wiki/Foo_(bar))";
    expect(extractExternalLinks(md)).toEqual([
      { name: "Wiki", url: "https://en.wikipedia.org/wiki/Foo_(bar)" },
    ]);
  });

  it("strips optional titles and supports angle-bracket destinations", () => {
    const md = [
      '[Title](https://example.com/a "A title")',
      "[Angle](<https://example.com/b>)",
    ].join("\n");
    expect(extractExternalLinks(md)).toEqual([
      { name: "Title", url: "https://example.com/a" },
      { name: "Angle", url: "https://example.com/b" },
    ]);
  });

  it("ignores non-http schemes and deduplicates repeated URLs", () => {
    const md = [
      "[Mail](mailto:a@example.com)",
      "[JS](javascript:alert(1))",
      "[One](https://example.com/x)",
      "[Two](https://example.com/x)",
    ].join("\n");
    expect(extractExternalLinks(md)).toEqual([
      { name: "One", url: "https://example.com/x" },
    ]);
  });

  it("extracts videos with query strings using the extension capture", () => {
    const md = "![Clip](https://images.amplenote.com/clip.mp4?token=abc)";
    expect(extractVideos(md)).toEqual([
      {
        name: "Clip",
        url: "https://images.amplenote.com/clip.mp4?token=abc",
        format: "mp4",
      },
    ]);
  });

  it("deduplicates repeated videos and images", () => {
    const md = [
      "![V](https://images.amplenote.com/a.mp4)",
      "![V](https://images.amplenote.com/a.mp4)",
    ].join("\n");
    expect(extractVideos(md)).toHaveLength(1);
    expect(
      mapImageItems([
        { src: "https://images.amplenote.com/a.png" },
        { src: "https://images.amplenote.com/a.png" },
      ])
    ).toHaveLength(1);
  });

  it("skips attachments without a UUID and derives format from MIME", () => {
    expect(
      mapAttachmentItems([
        { name: "no-uuid.pdf" },
        { name: "file", uuid: "u-1", type: "application/pdf" },
      ])
    ).toEqual([
      {
        name: "file",
        url: "attachment://u-1",
        format: "pdf",
        type: "Attachment",
      },
    ]);
  });

  it("derives formats from query/hash-safe URLs", () => {
    expect(formatFromUrl("https://example.com/a/B.PDF?x=1#frag")).toBe("pdf");
    expect(formatFromUrl("https://example.com/page")).toBe("url");
    expect(extensionFromName("photo.JPG#x")).toBe("jpg");
  });
});

describe("single-pass counters — Happy Path & Edge Cases", () => {
  it("counts attachments by supported extensions in one pass", () => {
    const attachments = [
      { name: "sheet.xlsx" },
      { name: "old.xls" },
      { name: "doc.docx" },
      { name: "legacy.doc" },
      { name: "slides.pptx" },
      { name: "deck.ppt" },
      { name: "manual.pdf" },
      { name: "data.json" },
      { name: "archive.zip" },
    ];
    const counts = countAttachmentsByExtension(attachments);
    expect(counts.xlsx).toHaveLength(1);
    expect(counts.xls).toHaveLength(1);
    expect(counts.docx).toHaveLength(1);
    expect(counts.doc).toHaveLength(1);
    expect(counts.pptx).toHaveLength(1);
    expect(counts.ppt).toHaveLength(1);
    expect(counts.pdf).toHaveLength(1);
    expect(counts.json).toHaveLength(1);
  });

  it("counts images including webp and others buckets", () => {
    const images = [
      { src: "a.jpg" },
      { src: "b.jpeg" },
      { src: "c.png" },
      { src: "d.gif" },
      { src: "e.bmp" },
      { src: "f.webp" },
      { src: "g.avif" },
    ];
    const counts = countImagesByExtension(images);
    expect(counts.jpg).toHaveLength(2);
    expect(counts.png).toHaveLength(1);
    expect(counts.gif).toHaveLength(1);
    expect(counts.bmp).toHaveLength(1);
    expect(counts.webp).toHaveLength(1);
    expect(counts.others).toHaveLength(1);
  });

  it("counts supported audio attachments and gates .mp4 on audio/ MIME", () => {
    const attachments = [
      { name: "clip.aac" },
      { name: "tune.mid" },
      { name: "voice.m4a" },
      { name: "song.mp3" },
      { name: "track.mpeg" },
      { name: "podcast.mp4", type: "audio/mp4" },
      { name: "movie.mp4", type: "video/mp4" },
      { name: "effect.ogg" },
      { name: "note.wav" },
      { name: "master.flac" },
      { name: "readme.pdf" },
    ];
    expect(isAudioAttachment({ name: "podcast.mp4", type: "audio/mp4" })).toBe(
      true
    );
    expect(isAudioAttachment({ name: "movie.mp4", type: "video/mp4" })).toBe(
      false
    );
    const counts = countAudioByFormat(attachments);
    expect(counts.aac).toHaveLength(1);
    expect(counts.mid).toHaveLength(1);
    expect(counts.m4a).toHaveLength(1);
    expect(counts.mp3).toHaveLength(1);
    expect(counts.mpeg).toHaveLength(1);
    expect(counts.mp4).toHaveLength(1);
    expect(counts.ogg).toHaveLength(1);
    expect(counts.wav).toHaveLength(1);
    expect(counts.flac).toHaveLength(1);
  });

  it("counts videos by format and ignores unknown formats", () => {
    const counts = countVideosByFormat([
      { format: "mp4" },
      { format: "mov" },
      { format: "mpg" },
      { format: "webm" },
      { format: "avi" },
      { format: "toString" },
    ]);
    expect(counts.mp4).toHaveLength(1);
    expect(counts.mov).toHaveLength(1);
    expect(counts.mpg).toHaveLength(1);
    expect(counts.webm).toHaveLength(1);
  });
});

describe("mapAttachmentItems & mapImageItems — Happy Path", () => {
  it("normalizes attachment items", () => {
    const mapped = mapAttachmentItems([{ name: "report.pdf", uuid: "u-1" }]);
    expect(mapped).toEqual([
      {
        name: "report.pdf",
        url: "attachment://u-1",
        format: "pdf",
        type: "Attachment",
      },
    ]);
  });

  it("normalizes image items", () => {
    const mapped = mapImageItems([
      { src: "https://images.amplenote.com/photo.png" },
    ]);
    expect(mapped).toEqual([
      {
        name: "photo.png",
        url: "https://images.amplenote.com/photo.png",
        format: "png",
        type: "Image",
      },
    ]);
  });

  it("extracts Amplenote dev-host videos with query strings", () => {
    const videos = extractVideos(
      "![demo](https://images-dev.amplenote.com/clip.webm?v=1)"
    );
    expect(videos).toEqual([
      {
        name: "demo",
        url: "https://images-dev.amplenote.com/clip.webm?v=1",
        format: "webm",
      },
    ]);
  });
});
