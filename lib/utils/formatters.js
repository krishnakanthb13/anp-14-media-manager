/**
 * Merges consecutive JSON array blocks produced per note into a single valid array string.
 * @param {string} inputString
 * @returns {string}
 */
export function convertBrackets(inputString) {
  return inputString.replace(/]\n\[/g, ",");
}

/**
 * Returns the header row(s) for tabular download formats.
 * @param {string} dwFormat
 * @returns {string}
 */
export function getDownloadHeader(dwFormat) {
  if (dwFormat === "download_md") {
    return (
      `|Note Name|Note UUID|Note Tags|Media Name|Media URL|Media Format|Media Type|Media Type Selection|\n` +
      `|---|---|---|---|---|---|---|---|\n`
    );
  }
  if (dwFormat === "download_csv") {
    return `Note Name,Note UUID,Note Tags,Media Name,Media URL,Media Format,Media Type,Media Type Selection\n`;
  }
  return "";
}

/**
 * Neutralizes spreadsheet formula injection characters and escapes double quotes for CSV cells.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizeCsvCell(value) {
  const text = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/**
 * Formats extracted media items for a single note according to the requested download format.
 * @param {Array<{ name: string, url: string, format: string | null, type: string }>} items
 * @param {{ name: string, uuid: string, tags: Array<string> }} note
 * @param {string} dwFormat
 * @param {string} objectType
 * @returns {string}
 */
export function formatDownloadEntries(items, note, dwFormat, objectType) {
  if (items.length === 0) return "";

  if (dwFormat === "download_md") {
    const rows = items
      .map(
        (link) =>
          `|${note.name}|${note.uuid}|${note.tags}|${link.name}|${link.url}|${link.format}|${link.type}|${objectType}|`
      )
      .join("\n");
    return `${rows}\n`;
  }

  if (dwFormat === "download_csv") {
    const rows = items
      .map((link) =>
        [
          note.name,
          note.uuid,
          note.tags,
          link.name,
          link.url,
          link.format,
          link.type,
          objectType,
        ]
          .map(sanitizeCsvCell)
          .join(",")
      )
      .join("\n");
    return `${rows}\n`;
  }

  if (dwFormat === "download_txt") {
    const rows = items
      .map(
        (link) => `
Note Name: ${note.name},
Note UUID: ${note.uuid},
Note Tags: ${note.tags},
Link Name: ${link.name},
Link URL: ${link.url},
Link Format: ${link.format},
Link Type: ${link.type},
Object Type: ${objectType}
`
      )
      .join("\n");
    return `${rows}\n`;
  }

  if (dwFormat === "download_json" || dwFormat === "download_html") {
    const jsonLinks = items.map((link) => ({
      noteName: note.name,
      noteUUID: note.uuid,
      noteTags: note.tags,
      linkName: link.name,
      linkURL: link.url,
      linkFormat: link.format,
      linkType: link.type,
      objectType: objectType,
    }));
    return `${JSON.stringify(jsonLinks, null, 2)}\n`;
  }

  return "";
}
