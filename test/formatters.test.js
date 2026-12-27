import {
  convertBrackets,
  formatDownloadEntries,
  getDownloadHeader,
} from "../lib/utils/formatters.js";

const mockNote = (overrides = {}) => ({
  name: "Project Notes",
  uuid: "note-123",
  tags: ["work"],
  ...overrides,
});

const mockItem = (overrides = {}) => ({
  name: "report.pdf",
  url: "attachment://att-1",
  format: "pdf",
  type: "Attachment",
  ...overrides,
});

describe("convertBrackets — Happy Path & Edge Cases", () => {
  it("merges adjacent JSON arrays separated by newline", () => {
    expect(convertBrackets('[{"a":1}]\n[{"b":2}]')).toBe('[{"a":1},{"b":2}]');
  });

  it("leaves a single array unchanged", () => {
    expect(convertBrackets('[{"a":1}]')).toBe('[{"a":1}]');
  });
});

describe("getDownloadHeader — Happy Path & Edge Cases", () => {
  it("returns markdown table header for download_md", () => {
    expect(getDownloadHeader("download_md")).toContain("|Note Name|");
  });

  it("returns CSV header for download_csv", () => {
    expect(getDownloadHeader("download_csv")).toBe(
      "Note Name,Note UUID,Note Tags,Media Name,Media URL,Media Format,Media Type,Media Type Selection\n"
    );
  });

  it("returns empty string for json/txt/html/unknown", () => {
    expect(getDownloadHeader("download_json")).toBe("");
    expect(getDownloadHeader("download_txt")).toBe("");
    expect(getDownloadHeader("download_html")).toBe("");
    expect(getDownloadHeader("unknown")).toBe("");
  });
});

describe("formatDownloadEntries — Happy Path", () => {
  it("formats markdown table rows", () => {
    const out = formatDownloadEntries(
      [mockItem()],
      mockNote(),
      "download_md",
      "all-attachments"
    );
    expect(out).toBe(
      "|Project Notes|note-123|work|report.pdf|attachment://att-1|pdf|Attachment|all-attachments|\n"
    );
  });

  it("formats JSON output for download_json and download_html", () => {
    const out = formatDownloadEntries(
      [mockItem()],
      mockNote(),
      "download_json",
      "all-attachments"
    );
    const parsed = JSON.parse(out);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].noteUUID).toBe("note-123");
  });

  it("formats TXT output", () => {
    const out = formatDownloadEntries(
      [mockItem()],
      mockNote(),
      "download_txt",
      "all-attachments"
    );
    expect(out).toContain("Note Name: Project Notes,");
    expect(out).toContain("Link URL: attachment://att-1,");
  });
});

describe("formatDownloadEntries — Edge Cases", () => {
  it("returns empty string when items array is empty", () => {
    expect(
      formatDownloadEntries([], mockNote(), "download_md", "all-attachments")
    ).toBe("");
  });

  it("returns empty string for unknown format", () => {
    expect(
      formatDownloadEntries(
        [mockItem()],
        mockNote(),
        "download_xml",
        "all-attachments"
      )
    ).toBe("");
  });

  it("does not render null formats as the literal string 'null'", () => {
    const out = formatDownloadEntries(
      [mockItem({ name: "Site", url: "https://example.com", format: null, type: "Link" })],
      mockNote({ tags: ["a", "b"] }),
      "download_md",
      "all-links"
    );
    expect(out).toContain("|Site|https://example.com|—|Link|");
    expect(out).not.toContain("|null|");
  });

  it("escapes pipe and newline characters in markdown table cells", () => {
    const out = formatDownloadEntries(
      [mockItem({ name: "A | B\nC" })],
      mockNote({ name: "Note | Pipe", tags: ["x | y"] }),
      "download_md",
      "all-attachments"
    );
    expect(out).toContain("Note \\| Pipe");
    expect(out).toContain("x \\| y");
    expect(out).toContain("A \\| B C");
  });

  it("serializes noteTags as an array in JSON and joins tags in CSV", () => {
    const out = formatDownloadEntries(
      [mockItem()],
      mockNote({ tags: ["alpha", "beta"] }),
      "download_json",
      "all-attachments"
    );
    expect(JSON.parse(out)[0].noteTags).toEqual(["alpha", "beta"]);
    const csv = formatDownloadEntries(
      [mockItem()],
      mockNote({ tags: ["alpha", "beta"] }),
      "download_csv",
      "all-attachments"
    );
    expect(csv).toContain('"alpha, beta"');
  });
});

describe("formatDownloadEntries — Regression (CSV Formula Injection)", () => {
  it("prefixes formula-starting values with single quote and escapes double quotes", () => {
    const out = formatDownloadEntries(
      [mockItem({ name: '=CMD|" /C calc"!A0' })],
      mockNote({ name: '+SUM(A1:A2) "quoted"' }),
      "download_csv",
      "all-attachments"
    );
    expect(out).toContain('"\'+SUM(A1:A2) ""quoted"""');
    expect(out).toContain('"\'=CMD|"" /C calc""!A0"');
  });
});
