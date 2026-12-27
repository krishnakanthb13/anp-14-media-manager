import {
  countAttachmentsByExtension,
  countImagesByExtension,
  countVideosByFormat,
  extractDownloadLinks,
  extractExternalLinks,
  extractVideos,
  mapAttachmentItems,
  mapImageItems,
  mapVideoItems,
  splitImagesByHost,
} from "../lib/utils/mediaExtractors.js";

describe("splitImagesByHost — Happy Path", () => {
  it("splits Amplenote-hosted and external images", () => {
    const images = [
      { src: "https://images.amplenote.com/abc.png" },
      { src: "https://example.com/photo.jpg" },
    ];
    const { ampleNoteImages, nonAmpleNoteImages } = splitImagesByHost(images);
    expect(ampleNoteImages).toHaveLength(1);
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
      format: "report.pdf",
      type: "Link",
    });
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
  });

  it("counts images including others bucket", () => {
    const images = [
      { src: "a.jpg" },
      { src: "b.jpeg" },
      { src: "c.png" },
      { src: "d.gif" },
      { src: "e.bmp" },
      { src: "f.webp" },
    ];
    const counts = countImagesByExtension(images);
    expect(counts.jpg).toHaveLength(2);
    expect(counts.png).toHaveLength(1);
    expect(counts.gif).toHaveLength(1);
    expect(counts.bmp).toHaveLength(1);
    expect(counts.others).toHaveLength(1);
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
});
