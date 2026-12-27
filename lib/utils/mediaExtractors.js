import {
  AMPLENOTE_IMAGES_PREFIX,
  getLinkRegex,
  getVideoRegex,
} from "../constants.js";

/**
 * Remove inline code spans (single or multi-backtick) from a non-fenced text chunk.
 * Respects backslash-escaped backticks and preserves newlines.
 * @param {string} text
 * @returns {string}
 */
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
 * Splits images into Amplenote-hosted and externally-hosted arrays.
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {{ ampleNoteImages: Array<{ src: string }>, nonAmpleNoteImages: Array<{ src: string }> }}
 */
export function splitImagesByHost(imagesAPI) {
  const ampleNoteImages = [];
  const nonAmpleNoteImages = [];

  for (const image of Array.isArray(imagesAPI) ? imagesAPI : []) {
    if (typeof image?.src !== "string") continue;
    if (image.src.startsWith(AMPLENOTE_IMAGES_PREFIX)) {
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
  return [...cleaned.matchAll(getVideoRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split(".").pop().toLowerCase(),
  }));
}

/**
 * Extracts external (non-Amplenote, non-attachment) links from note markdown (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string }>}
 */
export function extractExternalLinks(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  return [...cleaned.matchAll(getLinkRegex())].map((match) => ({
    name: match[1],
    url: match[2],
  }));
}

/**
 * Extracts external links formatted for download exports (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string | null, type: string }>}
 */
export function extractDownloadLinks(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  return [...cleaned.matchAll(getLinkRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split("/").pop() || null,
    type: "Link",
  }));
}

/**
 * Groups attachments by supported file extension in a single pass (case-insensitive).
 * @param {Array<{ name: string }>} attachmentsAPI
 * @returns {{ xlsx: Array, xls: Array, docx: Array, doc: Array, pptx: Array, ppt: Array, pdf: Array }}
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
  }

  return counts;
}

/**
 * Groups images by common extension in a single pass (case-insensitive).
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {{ jpg: Array, png: Array, gif: Array, bmp: Array, others: Array }}
 */
export function countImagesByExtension(imagesAPI) {
  const counts = {
    jpg: [],
    png: [],
    gif: [],
    bmp: [],
    others: [],
  };

  for (const image of Array.isArray(imagesAPI) ? imagesAPI : []) {
    const cleanSrc = String(image?.src || "").split("?")[0].toLowerCase();
    if (cleanSrc.endsWith(".jpg") || cleanSrc.endsWith(".jpeg")) {
      counts.jpg.push(image);
    } else if (cleanSrc.endsWith(".png")) counts.png.push(image);
    else if (cleanSrc.endsWith(".gif")) counts.gif.push(image);
    else if (cleanSrc.endsWith(".bmp")) counts.bmp.push(image);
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
 * @param {Array<{ name: string, uuid: string }>} attachmentsAPI
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapAttachmentItems(attachmentsAPI) {
  return (Array.isArray(attachmentsAPI) ? attachmentsAPI : []).map((link) => {
    const name = String(link?.name || "");
    const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
    return {
      name,
      url: `attachment://${link?.uuid || ""}`,
      format: ext,
      type: "Attachment",
    };
  });
}

/**
 * Maps image API objects to normalized download item records.
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapImageItems(imagesAPI) {
  return (Array.isArray(imagesAPI) ? imagesAPI : []).map((link) => {
    const src = String(link?.src || "");
    const cleanSrc = src.split("?")[0];
    const name = cleanSrc.split("/").pop() || src;
    const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
    return {
      name,
      url: src,
      format: ext,
      type: "Image",
    };
  });
}

/**
 * Extracts Amplenote video links formatted for download exports (code-safe).
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapVideoItems(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  return [...cleaned.matchAll(getVideoRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split(".").pop().toLowerCase(),
    type: "Video",
  }));
}
