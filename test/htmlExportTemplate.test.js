import { buildHtmlExport } from "../lib/ui/htmlExportTemplate.js";

describe("buildHtmlExport — Happy Path", () => {
  it("embeds converted JSON array data into a standalone HTML document", () => {
    const input = '[{"noteUUID":"1"}]\n[{"noteUUID":"2"}]';
    const html = buildHtmlExport(input);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain('const data = [{"noteUUID":"1"},{"noteUUID":"2"}];');
  });
});

describe("buildHtmlExport — Edge Cases & Security Regressions", () => {
  it("defaults empty export data to an empty array", () => {
    const html = buildHtmlExport("   ");
    expect(html).toContain("const data = [];");
  });

  it("escapes closing script tags inside JSON payloads", () => {
    const html = buildHtmlExport('[{"linkName":"</script><script>x"}]');
    expect(html).toContain("<\\/script>");
    expect(html).not.toContain('[{"linkName":"</script>');
  });

  it("uses replaceChildren() instead of innerHTML", () => {
    const html = buildHtmlExport("[]");
    expect(html).not.toContain("innerHTML");
    expect(html).toContain("replaceChildren()");
  });

  it("validates http/https protocols and sets noopener,noreferrer on window.open", () => {
    const html = buildHtmlExport("[]");
    expect(html).toContain(
      "parsed.protocol === 'http:' || parsed.protocol === 'https:'"
    );
    expect(html).toContain(
      "window.open(parsed.href, '_blank', 'noopener,noreferrer')"
    );
  });
});
