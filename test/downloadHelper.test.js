import { jest } from "@jest/globals";
import {
  buildProxiedFetchUrl,
  downloadTextFile,
  sanitizeDownloadFilename,
} from "../lib/api/downloadHelper.js";

describe("buildProxiedFetchUrl — allowlist & hardening", () => {
  it("proxies allowlisted https hosts via the official cors-proxy", () => {
    const out = buildProxiedFetchUrl(
      "https://ample-attachments.s3.us-west-2.amazonaws.com/note/file.pdf?sig=1"
    );
    expect(out).toBe(
      "https://plugins.amplenote.com/cors-proxy?apiurl=" +
        encodeURIComponent(
          "https://ample-attachments.s3.us-west-2.amazonaws.com/note/file.pdf?sig=1"
        )
    );
  });

  it("returns non-allowlisted https URLs unchanged", () => {
    expect(buildProxiedFetchUrl("https://example.com/a.png")).toBe(
      "https://example.com/a.png"
    );
  });

  it("rejects http, credentials, non-default ports, and invalid URLs", () => {
    expect(buildProxiedFetchUrl("http://images.amplenote.com/a.png")).toBe("");
    expect(
      buildProxiedFetchUrl("https://user:pass@images.amplenote.com/a.png")
    ).toBe("");
    expect(buildProxiedFetchUrl("https://images.amplenote.com:8443/a.png")).toBe(
      ""
    );
    expect(buildProxiedFetchUrl("javascript:alert(1)")).toBe("");
    expect(buildProxiedFetchUrl("not a url")).toBe("");
  });
});

describe("sanitizeDownloadFilename — filesystem safety", () => {
  it("replaces unsafe characters and preserves normal names", () => {
    expect(sanitizeDownloadFilename("Report:Q1.pdf")).toBe("Report_Q1.pdf");
    expect(sanitizeDownloadFilename("photo.png")).toBe("photo.png");
  });

  it("removes traversal and leading/trailing dots/spaces", () => {
    const cleaned = sanitizeDownloadFilename("../../evil.txt");
    expect(cleaned).not.toContain("..");
    expect(cleaned).not.toContain("/");
    expect(sanitizeDownloadFilename("..")).toBe("media");
    expect(sanitizeDownloadFilename("name. ")).toBe("name");
  });

  it("prefixes Windows reserved device names", () => {
    expect(sanitizeDownloadFilename("CON")).toBe("_CON");
    expect(sanitizeDownloadFilename("nul.txt")).toBe("_nul.txt");
  });

  it("caps filename length while preserving the extension", () => {
    const longName = "a".repeat(300) + ".pdf";
    const out = sanitizeDownloadFilename(longName);
    expect(out.length).toBeLessThanOrEqual(200);
    expect(out.endsWith(".pdf")).toBe(true);
  });

  it("uses the fallback for empty input", () => {
    expect(sanitizeDownloadFilename("", "fallback.bin")).toBe("fallback.bin");
  });
});

describe("downloadTextFile — delayed revoke", () => {
  it("revokes the object URL after a delay instead of synchronously", async () => {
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
    jest.useFakeTimers();
    try {
      await downloadTextFile("data", "file.txt", {
        YYMMDD: "20260101",
        HHMMSS: "120000",
      });
      expect(anchor.click).toHaveBeenCalled();
      expect(global.URL.revokeObjectURL).not.toHaveBeenCalled();
      jest.advanceTimersByTime(1600);
      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");
    } finally {
      jest.useRealTimers();
      global.document = originalDocument;
      global.URL = originalURL;
    }
  });
});
