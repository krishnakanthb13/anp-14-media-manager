import {
  AMPLENOTE_IMAGES_HOSTS,
  getVideoRegex,
} from "../constants.js";

function stripInlineCodeSpans(text) {
  if (!text.includes("`")) return text;
  let result = "";
  let i = 0;
  const len = text.length;

  while (i < len) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < len && text[i + 1] === "`") {
      result += "\\`";
      i += 2;
      continue;
    }
    if (ch === "`") {
      let tickEnd = i;
      while (tickEnd < len && text[tickEnd] === "`") tickEnd++;
      const tickLen = tickEnd - i;
      let j = tickEnd;
      let closeStart = -1;
      let prevWasNewline = false;
      while (j < len) {
        if (text[j] === "\n") {
          if (prevWasNewline) break;
          prevWasNewline = true;
          j++;
          continue;
        }
        if (text[j] !== " " && text[j] !== "\t" && text[j] !== "\r") {
          prevWasNewline = false;
        }
        if (text[j] === "`") {
          let runEnd = j;
          while (runEnd < len && text[runEnd] === "`") runEnd++;
          if (runEnd - j === tickLen) {
            closeStart = j;
            break;
          }
          j = runEnd;
          continue;
        }
        j++;
      }
      if (closeStart !== -1) {
        const closeEnd = closeStart + tickLen;
        result += text.slice(i, closeEnd).replace(/[^\n]/g, " ");
        i = closeEnd;
        continue;
      }
      result += text.slice(i, tickEnd);
      i = tickEnd;
      continue;
    }
    result += ch;
    i++;
  }
  return result;
}

/**
 * Strips Markdown fenced code blocks (``` and ~~~) and inline code spans
 * while preserving line breaks so code examples do not pollute extracted media.
 * @param {string} markdown
 * @returns {string}
 */
export function stripCodeContent(markdown) {
  if (!markdown || typeof markdown !== "string") return "";

  const lines = markdown.split(/\r?\n/);
  const out = [];
  let fenceChar = "";
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fenceChar) {
      const closeMatch = line.match(/^(?:>\s*)* {0,3}(`{3,}|~{3,})[ \t]*$/);
      if (
        closeMatch &&
        closeMatch[1][0] === fenceChar &&
        closeMatch[1].length >= fenceLen
      ) {
        fenceChar = "";
        fenceLen = 0;
      }
      out.push("");
      continue;
    }
    const openMatch = line.match(/^(?:>\s*)* {0,3}(`{3,}|~{3,})(.*)$/);
    if (openMatch) {
      const marker = openMatch[1];
      const info = openMatch[2];
      if (marker[0] === "~" || !info.includes("`")) {
        fenceChar = marker[0];
        fenceLen = marker.length;
        out.push("");
        continue;
      }
    }
    out.push(line);
  }

  return stripInlineCodeSpans(out.join("\n"));
}

/**
 * Extract a lowercase file extension from a filename.
 * @param {string} name
 * @returns {string}
 */
export function extensionFromName(name) {
  const clean = String(name || "").split(/[?#]/)[0].trim();
  const dot = clean.lastIndexOf(".");
  if (dot <= 0 || dot >= clean.length - 1) return "";
  return clean.slice(dot + 1).toLowerCase();
}

/**
 * Derive a file extension from a filename or a MIME type (e.g. application/pdf).
 * @param {string} name
 * @param {string} [mime]
 * @returns {string}
 */
export function extensionFromNameOrMime(name, mime) {
  const fromName = extensionFromName(name);
  if (fromName) return fromName;
  const type = String(mime || "").toLowerCase().trim();
  if (type.includes("/")) {
    const subtype = type.split("/")[1].split(";")[0].split("+")[0];
    if (subtype) return subtype === "jpeg" ? "jpg" : subtype;
  }
  return "";
}

/**
 * Derive a normalized format from a URL (strips query/hash first).
 * Returns "url" when the URL has no file extension.
 * @param {string} url
 * @returns {string}
 */
export function formatFromUrl(url) {
  const clean = String(url || "").split(/[?#]/)[0];
  const tail = clean.split("/").pop() || "";
  return extensionFromName(tail) || "url";
}

/**
 * Deduplicate media items (or raw API objects) by a key function.
 * @param {Array} items
 * @param {(item: any) => string} [keyFn]
 * @returns {Array}
 */
export function dedupeMediaItems(items, keyFn) {
  const source = Array.isArray(items) ? items : [];
  const seen = new Set();
  const out = [];
  for (const item of source) {
    const key = keyFn
      ? keyFn(item)
      : `${item?.type || ""}|${item?.url || item?.src || ""}|${item?.uuid || ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function isExcludedLinkUrl(rawUrl) {
  if (!/^https?:\/\//i.test(rawUrl)) return true;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (AMPLENOTE_IMAGES_HOSTS.includes(host)) return true;
    if (
      (host === "www.amplenote.com" || host === "amplenote.com") &&
      /^\/notes(?:\/|$)/i.test(parsed.pathname)
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function parseMarkdownLinks(markdown) {
  const results = [];
  if (!markdown || typeof markdown !== "string") return results;

  const len = markdown.length;
  let i = 0;

  while (i < len) {
    if (markdown[i] === "\\") {
      i += 2;
      continue;
    }
    if (markdown[i] !== "[") {
      i++;
      continue;
    }
    if (i > 0 && markdown[i - 1] === "!") {
      i++;
      continue;
    }

    let j = i + 1;
    let label = "";
    let closed = -1;
    while (j < len) {
      const ch = markdown[j];
      if (ch === "\\" && j + 1 < len) {
        label += markdown[j + 1];
        j += 2;
        continue;
      }
      if (ch === "]") {
        closed = j;
        break;
      }
      if (ch === "\n" && markdown[j + 1] === "\n") break;
      label += ch;
      j++;
    }
    if (closed === -1) {
      i++;
      continue;
    }

    let k = closed + 1;
    if (markdown[k] !== "(") {
      i = closed + 1;
      continue;
    }
    k++;
    while (k < len && /\s/.test(markdown[k])) k++;

    let dest = "";
    if (markdown[k] === "<") {
      k++;
      const start = k;
      while (k < len && markdown[k] !== ">" && markdown[k] !== "\n") k++;
      if (markdown[k] !== ">") {
        i = closed + 1;
        continue;
      }
      dest = markdown.slice(start, k);
      k++;
    } else {
      const start = k;
      let depth = 0;
      while (k < len) {
        const ch = markdown[k];
        if (ch === "\\" && k + 1 < len) {
          k += 2;
          continue;
        }
        if (ch === "(") {
          depth += 1;
          k++;
          continue;
        }
        if (ch === ")") {
          if (depth === 0) break;
          depth -= 1;
          k++;
          continue;
        }
        if (ch === "\n" || ch === " " || ch === "\t") break;
        k++;
      }
      dest = markdown.slice(start, k);
    }

    while (k < len && /\s/.test(markdown[k])) k++;
    if (
      k < len &&
      (markdown[k] === '"' || markdown[k] === "'" || markdown[k] === "(")
    ) {
      const quote = markdown[k];
      const closeQuote = quote === "(" ? ")" : quote;
      let t = k + 1;
      while (t < len && markdown[t] !== closeQuote) {
        if (markdown[t] === "\\") t++;
        t++;
      }
      if (markdown[t] === closeQuote) {
        k = t + 1;
        while (k < len && /\s/.test(markdown[k])) k++;
      }
    }
    if (markdown[k] !== ")") {
      i = closed + 1;
      continue;
    }

    const url = dest.replace(/\\([()])/g, "$1").trim();
    if (url && !isExcludedLinkUrl(url)) {
      results.push({ name: label, url });
    }
    i = k + 1;
  }

  return results;
}

/**
 * Splits images into Amplenote-hosted and externally-hosted arrays.
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {{ ampleNoteImages: Array<{ src: string }>, nonAmpleNoteImages: Array<{ src: string }> }}
 */
export function splitImagesByHost(imagesAPI) {
  const ampleNoteImages = [];
  const nonAmpleNoteImages = [];

  for (const image of Array.isArray(imagesAPI) ? imagesAPI : []) {
    if (typeof image?.src !== "string") continue;
    let isAmplenote = false;
    try {
      const parsed = new URL(image.src);
      isAmplenote =
        (parsed.protocol === "https:" || parsed.protocol === "http:") &&
        AMPLENOTE_IMAGES_HOSTS.includes(parsed.hostname.toLowerCase());
    } catch {
      isAmplenote = false;
    }
    if (isAmplenote) {
      ampleNoteImages.push(image);
    } else {
      nonAmpleNoteImages.push(image);
    }
  }

  return { ampleNoteImages, nonAmpleNoteImages };
}

/**
 * Extracts Amplenote-hosted video links from note markdown (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string }>}
 */
export function extractVideos(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const videos = [...cleaned.matchAll(getVideoRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: String(match[3] || "").toLowerCase(),
  }));
  return dedupeMediaItems(videos, (video) => video.url);
}

/**
 * Extracts external http(s) links from note markdown (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string }>}
 */
export function extractExternalLinks(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const links = parseMarkdownLinks(cleaned).map((link) => ({
    name: link.name,
    url: link.url,
  }));
  return dedupeMediaItems(links, (link) => link.url);
}

/**
 * Extracts external links formatted for download exports (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function extractDownloadLinks(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const links = parseMarkdownLinks(cleaned).map((link) => ({
    name: link.name,
    url: link.url,
    format: formatFromUrl(link.url),
    type: "Link",
  }));
  return dedupeMediaItems(links, (link) => link.url);
}

/**
 * Groups attachments by supported file extension in a single pass (case-insensitive).
 * @param {Array<{ name: string }>} attachmentsAPI
 * @returns {{ xlsx: Array, xls: Array, docx: Array, doc: Array, pptx: Array, ppt: Array, pdf: Array, json: Array }}
 */
export function countAttachmentsByExtension(attachmentsAPI) {
  const counts = {
    xlsx: [],
    xls: [],
    docx: [],
    doc: [],
    pptx: [],
    ppt: [],
    pdf: [],
    json: [],
  };

  for (const attachment of Array.isArray(attachmentsAPI) ? attachmentsAPI : []) {
    const lower = String(attachment?.name || "").toLowerCase();
    if (lower.endsWith(".xlsx")) counts.xlsx.push(attachment);
    else if (lower.endsWith(".xls")) counts.xls.push(attachment);
    else if (lower.endsWith(".docx")) counts.docx.push(attachment);
    else if (lower.endsWith(".doc")) counts.doc.push(attachment);
    else if (lower.endsWith(".pptx")) counts.pptx.push(attachment);
    else if (lower.endsWith(".ppt")) counts.ppt.push(attachment);
    else if (lower.endsWith(".pdf")) counts.pdf.push(attachment);
    else if (lower.endsWith(".json")) counts.json.push(attachment);
  }

  return counts;
}

/**
 * Returns true if an attachment object represents an Amplenote-supported audio file.
 * For `.mp4`, requires an `audio/` MIME type on `attachment.type` (or `attachment.mime`).
 * @param {{ name?: string, type?: string, mime?: string }} attachment
 * @returns {boolean}
 */
export function isAudioAttachment(attachment) {
  if (!attachment) return false;
  const ext = extensionFromName(attachment.name);
  const mime = String(attachment.type || attachment.mime || "")
    .toLowerCase()
    .trim();
  if (
    ext === "aac" ||
    ext === "mid" ||
    ext === "m4a" ||
    ext === "mp3" ||
    ext === "mpeg" ||
    ext === "ogg" ||
    ext === "wav" ||
    ext === "flac"
  ) {
    return true;
  }
  if (ext === "mp4" && mime.startsWith("audio/")) return true;
  return !ext && mime.startsWith("audio/");
}

/**
 * Groups audio attachments by supported format in a single pass (case-insensitive).
 * @param {Array<{ name?: string, type?: string, mime?: string }>} attachmentsAPI
 * @returns {{ aac: Array, mid: Array, m4a: Array, mp3: Array, mpeg: Array, mp4: Array, ogg: Array, wav: Array, flac: Array }}
 */
export function countAudioByFormat(attachmentsAPI) {
  const counts = {
    aac: [],
    mid: [],
    m4a: [],
    mp3: [],
    mpeg: [],
    mp4: [],
    ogg: [],
    wav: [],
    flac: [],
  };

  for (const attachment of Array.isArray(attachmentsAPI) ? attachmentsAPI : []) {
    if (!isAudioAttachment(attachment)) continue;
    const ext = extensionFromNameOrMime(
      attachment?.name,
      attachment?.type || attachment?.mime
    );
    if (Object.prototype.hasOwnProperty.call(counts, ext)) {
      counts[ext].push(attachment);
    }
  }

  return counts;
}

/**
 * Groups images by common extension in a single pass (case-insensitive).
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {{ jpg: Array, png: Array, gif: Array, bmp: Array, webp: Array, others: Array }}
 */
export function countImagesByExtension(imagesAPI) {
  const counts = {
    jpg: [],
    png: [],
    gif: [],
    bmp: [],
    webp: [],
    others: [],
  };

  for (const image of Array.isArray(imagesAPI) ? imagesAPI : []) {
    const cleanSrc = String(image?.src || "").split(/[?#]/)[0].toLowerCase();
    if (cleanSrc.endsWith(".jpg") || cleanSrc.endsWith(".jpeg")) {
      counts.jpg.push(image);
    } else if (cleanSrc.endsWith(".png")) counts.png.push(image);
    else if (cleanSrc.endsWith(".gif")) counts.gif.push(image);
    else if (cleanSrc.endsWith(".bmp")) counts.bmp.push(image);
    else if (cleanSrc.endsWith(".webp")) counts.webp.push(image);
    else counts.others.push(image);
  }

  return counts;
}

/**
 * Groups extracted videos by format in a single pass (case-insensitive).
 * @param {Array<{ format: string }>} videos
 * @returns {{ mp4: Array, mov: Array, mpg: Array, webm: Array }}
 */
export function countVideosByFormat(videos) {
  const counts = {
    mp4: [],
    mov: [],
    mpg: [],
    webm: [],
  };

  for (const video of Array.isArray(videos) ? videos : []) {
    const fmt = String(video?.format || "").toLowerCase();
    if (Object.prototype.hasOwnProperty.call(counts, fmt)) {
      counts[fmt].push(video);
    }
  }

  return counts;
}

/**
 * Maps attachment API objects to normalized download item records.
 * Attachments without a UUID are skipped.
 * @param {Array<{ name: string, uuid: string, type?: string }>} attachmentsAPI
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapAttachmentItems(attachmentsAPI) {
  const mapped = (Array.isArray(attachmentsAPI) ? attachmentsAPI : [])
    .filter(
      (link) => link && typeof link.uuid === "string" && link.uuid.trim()
    )
    .map((link) => {
      const name = String(link?.name || "");
      return {
        name,
        url: `attachment://${link.uuid}`,
        format: extensionFromNameOrMime(name, link?.type),
        type: "Attachment",
      };
    });
  return dedupeMediaItems(mapped, (item) => item.url);
}

/**
 * Maps image API objects to normalized download item records.
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapImageItems(imagesAPI) {
  const mapped = (Array.isArray(imagesAPI) ? imagesAPI : []).map((link) => {
    const src = String(link?.src || "");
    const cleanSrc = src.split(/[?#]/)[0];
    const name = cleanSrc.split("/").pop() || src;
    return {
      name,
      url: src,
      format: extensionFromName(name),
      type: "Image",
    };
  });
  return dedupeMediaItems(mapped, (item) => item.url);
}

/**
 * Extracts Amplenote video links formatted for download exports (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapVideoItems(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const videos = [...cleaned.matchAll(getVideoRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: String(match[3] || "").toLowerCase(),
    type: "Video",
  }));
  return dedupeMediaItems(videos, (item) => item.url);
}
