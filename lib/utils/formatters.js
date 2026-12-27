/**
 * Decodes HTML entities safely (for plain-text display after stripping markup).
 * @param {unknown} str
 * @returns {string}
 */
function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 0 && n <= 0x10ffff
        ? String.fromCodePoint(n)
        : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n >= 0 && n <= 0x10ffff
        ? String.fromCodePoint(n)
        : _;
    });
}

function safeDecodeURIComponent(str) {
  const s = String(str || "");
  if (!/%[0-9a-fA-F]{2}/.test(s)) return s;
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * Strips Amplenote HTML-comment annotations, inline formatting tags (e.g. `<mark>`),
 * markdown styling markers, escaped punctuation, HTML entities, and optional URL-encoding.
 * @param {unknown} value
 * @param {{ decodeUrl?: boolean, stripInlineMarkdown?: boolean }} [options={}]
 * @returns {string}
 */
export function cleanDisplayText(value, options = {}) {
  const { decodeUrl = false, stripInlineMarkdown = true } = options;
  let text = String(value ?? "");
  if (decodeUrl) text = safeDecodeURIComponent(text);
  text = text.replace(/<!--[\s\S]*?-->/g, "");
  text = text.replace(/<br\s*\/?>/gi, " ");
  text = text.replace(
    /<\/?(?:mark|span|b|strong|i|em|u|s|del|strike|code|font|sub|sup|small|big|a)(?:\s[^>]*)?>/gi,
    ""
  );
  text = decodeHtmlEntities(text);
  if (stripInlineMarkdown) {
    text = text.replace(/==([^=]+?)==/g, "$1");
    text = text.replace(/\^([^^]+?)\^/g, "$1");
    text = text.replace(/\*\*([^*]+?)\*\*/g, "$1");
    text = text.replace(/__([^_]+?)__/g, "$1");
    text = text.replace(/~~([^~]+?)~~/g, "$1");
    text = text.replace(/~([^~]+?)~/g, "$1");
    text = text.replace(/`([^`]+?)`/g, "$1");
    text = text.replace(
      /(^|[\s([{"'])\*([^*\s](?:[^*]*[^*\s])?)\*(?=$|[\s)\]}"'.,!?;:])/g,
      "$1$2"
    );
    text = text.replace(
      /(^|[\s([{"'])_([^_\s](?:[^_]*[^_\s])?)_(?=$|[\s)\]}"'.,!?;:])/g,
      "$1$2"
    );
  }
  text = text.replace(/\\([\\`*_{}[\]()#+\-.!|&~^=])/g, "$1");
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Merges consecutive JSON array blocks produced per note into a single valid array string.
 * @param {string} inputString
 * @returns {string}
 */
export function convertBrackets(inputString) {
  return String(inputString ?? "").replace(/]\s*\[/g, ",");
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
 * Escapes pipe and line-break characters for Markdown table cells.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeMarkdownTableCell(value) {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ");
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.filter((tag) => tag != null && String(tag).trim()).map(String);
  }
  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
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
  if (!Array.isArray(items) || items.length === 0) return "";

  const cleanNoteName =
    cleanDisplayText(note.name, { stripInlineMarkdown: true }) ||
    String(note.name ?? "");
  const noteTags = normalizeTags(note.tags);
  const noteTagsText = noteTags.join(", ");
  const cleanItemName = (link) => {
    const isFile =
      link.type === "Image" ||
      link.type === "Video" ||
      link.type === "Attachment";
    const stripMd = link.type === "Link" || link.type === "Video";
    return (
      cleanDisplayText(link.name, {
        decodeUrl: isFile,
        stripInlineMarkdown: stripMd,
      }) || String(link.name ?? "")
    );
  };
  const linkFormat = (link) =>
    link.format == null || link.format === "" ? "" : String(link.format);

  if (dwFormat === "download_md") {
    const rows = items
      .map((link) => {
        const cells = [
          cleanNoteName,
          note.uuid,
          noteTagsText,
          cleanItemName(link),
          link.url,
          linkFormat(link) || "—",
          link.type,
          objectType,
        ];
        return `|${cells.map(escapeMarkdownTableCell).join("|")}|`;
      })
      .join("\n");
    return `${rows}\n`;
  }

  if (dwFormat === "download_csv") {
    const rows = items
      .map((link) =>
        [
          cleanNoteName,
          note.uuid,
          noteTagsText,
          cleanItemName(link),
          link.url,
          linkFormat(link),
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
Note Name: ${cleanNoteName},
Note UUID: ${note.uuid},
Note Tags: ${noteTagsText},
Link Name: ${cleanItemName(link)},
Link URL: ${link.url},
Link Format: ${linkFormat(link) || "—"},
Link Type: ${link.type},
Object Type: ${objectType}
`
      )
      .join("\n");
    return `${rows}\n`;
  }

  if (dwFormat === "download_json" || dwFormat === "download_html") {
    const jsonLinks = items.map((link) => ({
      noteName: cleanNoteName,
      noteUUID: note.uuid,
      noteTags,
      linkName: cleanItemName(link),
      linkURL: link.url,
      linkFormat: linkFormat(link) || null,
      linkType: link.type,
      objectType: objectType,
    }));
    return `${JSON.stringify(jsonLinks, null, 2)}\n`;
  }

  return "";
}
