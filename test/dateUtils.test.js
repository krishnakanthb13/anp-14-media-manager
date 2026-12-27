import {
  formatDateTime,
  getCurrentDateTime,
} from "../lib/utils/dateUtils.js";

describe("getCurrentDateTime — Happy Path", () => {
  it("returns YYMMDD and HHMMSS strings in expected formats", () => {
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    expect(YYMMDD).toMatch(/^\d{8}$/);
    expect(HHMMSS).toMatch(/^\d{6}$/);
    expect(Number(HHMMSS.slice(0, 2))).toBeLessThan(24);
  });
});

describe("formatDateTime — Happy Path", () => {
  it("formats a valid ISO timestamp string", () => {
    const result = formatDateTime("2026-01-15T10:30:00Z");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("formatDateTime — Edge Cases", () => {
  it("handles epoch timestamp 0", () => {
    const result = formatDateTime(0);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("returns an empty string for unparseable input", () => {
    expect(formatDateTime("not-a-date")).toBe("");
    expect(formatDateTime(undefined)).toBe("");
    expect(formatDateTime(null)).toBe("");
    expect(formatDateTime("")).toBe("");
  });
});
