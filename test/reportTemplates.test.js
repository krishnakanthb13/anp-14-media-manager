import {
  buildAttachmentsReportRow,
  buildBasicReportRow,
  buildImagesReportRow,
  buildNoteSectionHeader,
  buildVideosReportRow,
} from "../lib/ui/reportTemplates.js";

const baseNote = (overrides = {}) => ({
  name: "Note | Name\nNext",
  uuid: "12345678-1234-1234-1234-123456789abc",
  tags: ["alpha | beta", "work"],
  created: "2026-01-15T10:30:00Z",
  updated: "2026-01-16T10:30:00Z",
  ...overrides,
});

describe("reportTemplates — table integrity", () => {
  it("escapes pipes and newlines in basic report rows", () => {
    const row = buildBasicReportRow(baseNote(), {
      attachments: 1,
      images: 2,
      ampleNoteImages: 1,
      nonAmpleNoteImages: 1,
      videos: 3,
      links: 4,
    });
    expect(row).toContain("Note \\| Name Next");
    expect(row).toContain("alpha \\| beta, work");
    expect(row.replace(/\\\|/g, "").split("\n")[0].split("|").length).toBe(10);
  });

  it("escapes pipes in attachment, image, and video rows", () => {
    const note = baseNote({ name: "A | B", tags: ["x | y"] });
    const att = buildAttachmentsReportRow(note, {
      xlsx: [], xls: [], docx: [], doc: [], pptx: [], ppt: [], pdf: [1],
    });
    const img = buildImagesReportRow(note, {
      jpg: [], png: [], gif: [], bmp: [], others: [],
    });
    const vid = buildVideosReportRow(note, {
      mp4: [], mov: [], mpg: [], webm: [],
    });
    for (const row of [att, img, vid]) {
      expect(row).toContain("A \\| B");
      expect(row).toContain("x \\| y");
    }
  });

  it("cleans HTML comments/markup titles in image and video rows", () => {
    const note = baseNote({ name: "Title <!-- {\"collapsed\":true} --> <mark>Hi</mark>" });
    const img = buildImagesReportRow(note, {
      jpg: [], png: [], gif: [], bmp: [], others: [],
    });
    const vid = buildVideosReportRow(note, {
      mp4: [], mov: [], mpg: [], webm: [],
    });
    expect(img).not.toContain("collapsed");
    expect(img).not.toContain("<mark>");
    expect(vid).toContain("Title Hi");
  });
});

describe("reportTemplates — note section header timestamps", () => {
  it("formats raw ISO timestamps without Invalid Date", () => {
    const header = buildNoteSectionHeader(baseNote());
    expect(header).not.toContain("Invalid Date");
    expect(header).toContain("2026");
    expect(header).toContain("alpha \\| beta, work");
  });

  it("returns empty for missing timestamps", () => {
    const header = buildNoteSectionHeader(
      baseNote({ created: "", updated: undefined })
    );
    expect(header).not.toContain("Invalid Date");
    expect(header).toContain("<mark>Created:</mark> \n");
  });
});
