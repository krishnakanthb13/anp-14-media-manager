(() => {
// anp-14-media-manager/lib/constants.js
var AMPLENOTE_IMAGES_HOSTS = ["images.amplenote.com", "images-dev.amplenote.com"];
var ATTACHMENT_HELP_URL = "https://www.amplenote.com/help/attachments#How_can_I_open_the_Manage_Files_view%2C_to_manage_my_attachments%3F";
var CORS_PROXY_URL = "https://plugins.amplenote.com/cors-proxy";
var CORS_PROXY_HOSTS = /* @__PURE__ */ new Set([
  "images.amplenote.com",
  "images-dev.amplenote.com",
  "www.amplenote.com",
  "public.amplenote.com",
  "ample-attachments.s3.us-west-2.amazonaws.com",
  "ample-attachments-dev.s3.us-west-2.amazonaws.com"
]);
var getVideoRegex = () => /!\[([^\]]*)\]\((https:\/\/images(?:-dev)?\.amplenote\.com\/[^)\s]*?\.(mp4|mov|mpg|webm)(?:[?#][^)\s]*)?)\)/gi;
var UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
var NOTE_UUID_REGEX = /^(?:local-)?[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
var SCAN_BATCH_SIZE = 10;
var CACHE_STALE_AFTER_MS = 24 * 60 * 60 * 1e3;
var CACHE_KEYS = {
  MEDIA_DATA: "ANP_MediaManager_Cache_v1",
  THEME: "ANP_MediaManager_Theme_v1",
  PREFS: "ANP_MediaManager_Prefs_v1"
};
var THEMES = [
  { id: "light", name: "Clean Daylight", icon: "\u2600\uFE0F", type: "light" },
  { id: "sepia", name: "Sepia Parchment", icon: "\u{1F4DC}", type: "light" },
  { id: "matcha", name: "Matcha Latte", icon: "\u{1F375}", type: "light" },
  { id: "nord-light", name: "Nord Frost", icon: "\u{1F9CA}", type: "light" },
  { id: "midnight", name: "Midnight Slate", icon: "\u{1F30C}", type: "dark" },
  { id: "nord", name: "Nord Arctic", icon: "\u2744\uFE0F", type: "dark" },
  { id: "dracula", name: "Dracula Neo", icon: "\u{1F9DB}", type: "dark" },
  { id: "emerald", name: "Emerald Forest", icon: "\u{1F332}", type: "dark" }
];
var HORIZONTAL_LINE = `

---

`;
var REPORT_TAG = ["-reports/-media-manager"];
var AUDIT_NOTE_NAME = "MD Media Manager: Audit";
var AUDIT_SETTING_KEY = "Media_Manager_Audit_UUID [Do not Edit!]";
var CANCEL_MESSAGE = "Operation has been cancelled. Tata! Bye Bye! Cya!";
var MISSING_SELECTION_MESSAGE = "Note: Select any one of the Object type and Formatting";
var ATTACHMENT_FILE_TYPES = [
  { type: "XLSX", ext: ".xlsx" },
  { type: "XLS", ext: ".xls" },
  { type: "DOCX", ext: ".docx" },
  { type: "DOC", ext: ".doc" },
  { type: "PPTX", ext: ".pptx" },
  { type: "PPT", ext: ".ppt" },
  { type: "PDF", ext: ".pdf" },
  { type: "JSON", ext: ".json" }
];
var IMAGE_FILE_TYPES = [
  { type: "JPG", ext: ".jpg" },
  { type: "JPEG", ext: ".jpeg" },
  { type: "PNG", ext: ".png" },
  { type: "GIF", ext: ".gif" },
  { type: "BMP", ext: ".bmp" },
  { type: "WEBP", ext: ".webp" }
];
var VIDEO_FILE_TYPES = [
  { type: "MP4", ext: ".mp4" },
  { type: "MOV", ext: ".mov" },
  { type: "MPG", ext: ".mpg" },
  { type: "WEBM", ext: ".webm" }
];
var AUDIO_FILE_TYPES = [
  { type: "AAC", ext: ".aac" },
  { type: "MID", ext: ".mid" },
  { type: "M4A", ext: ".m4a" },
  { type: "MP3", ext: ".mp3" },
  { type: "MPEG", ext: ".mpeg" },
  { type: "MP4", ext: ".mp4", requiresAudioMime: true },
  { type: "OGG", ext: ".ogg" },
  { type: "WAV", ext: ".wav" },
  { type: "FLAC", ext: ".flac" }
];
var TAG_INPUTS = [
  {
    label: "Select Tags [OR] (Each tag is searched separately)",
    type: "tags",
    limit: 10,
    placeholder: "Enter tag/'s' (Max 10)"
  },
  {
    label: "Select Tags [AND] (Combined tag is searched)",
    type: "tags",
    limit: 10,
    placeholder: "Enter tag/'s' (Max 10)"
  }
];
var REPORT_PROMPT_CONFIG = {
  title: "Select Details on which you want to your Report on.",
  options: {
    inputs: [
      ...TAG_INPUTS,
      {
        label: "Select the Object Type (Mandatory)",
        type: "radio",
        options: [
          { label: "Basic - All MD []() Formats", value: "basic" },
          { label: "Advanced - Attachments", value: "attachments" },
          { label: "Advanced - Images", value: "amplenote-images" },
          { label: "Advanced - Videos", value: "amplenote-videos" },
          { label: "Advanced - Audio", value: "audio" }
        ]
      }
    ]
  }
};
var LIST_PROMPT_CONFIG = {
  title: "Select Details on which you want to Report on.",
  options: {
    inputs: [
      ...TAG_INPUTS,
      {
        label: "Select the Object Type",
        type: "radio",
        options: [
          { label: "Attachments", value: "all-attachments" },
          { label: "Images", value: "all-images" },
          { label: "Videos", value: "all-videos" },
          { label: "Audio", value: "all-audio" },
          { label: "Links", value: "all-links" }
        ]
      }
    ]
  }
};
var DOWNLOAD_PROMPT_CONFIG = {
  title: "Select Details on which you want to Report on.",
  options: {
    inputs: [
      ...TAG_INPUTS,
      {
        label: "Select the Object Type",
        type: "radio",
        options: [
          { label: "Attachments", value: "all-attachments" },
          { label: "Images", value: "all-images" },
          { label: "Videos", value: "all-videos" },
          { label: "Audio", value: "all-audio" },
          { label: "Links", value: "all-links" },
          { label: "All the above", value: "everything" }
        ]
      },
      {
        label: "Select the Download Format",
        type: "radio",
        options: [
          { label: "Download as markdown Table", value: "download_md" },
          { label: "Download as CSV", value: "download_csv" },
          { label: "Download as TXT", value: "download_txt" },
          { label: "Download as JSON", value: "download_json" },
          { label: "Download as HTML", value: "download_html" }
        ]
      }
    ]
  }
};

// anp-14-media-manager/lib/utils/dateUtils.js
var pad2 = (value) => String(value).padStart(2, "0");
function getCurrentDateTime() {
  const now = /* @__PURE__ */ new Date();
  const YYMMDD = String(now.getFullYear()) + pad2(now.getMonth() + 1) + pad2(now.getDate());
  const HHMMSS = pad2(now.getHours()) + pad2(now.getMinutes()) + pad2(now.getSeconds());
  return { YYMMDD, HHMMSS };
}
function formatDateTime(dateTimeStr) {
  if (dateTimeStr === null || dateTimeStr === void 0 || dateTimeStr === "") {
    return "";
  }
  const date = dateTimeStr instanceof Date ? dateTimeStr : new Date(dateTimeStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

// anp-14-media-manager/lib/utils/mediaExtractors.js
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
        if (text[j] !== " " && text[j] !== "	" && text[j] !== "\r") {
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
function stripCodeContent(markdown) {
  if (!markdown || typeof markdown !== "string") return "";
  const lines = markdown.split(/\r?\n/);
  const out = [];
  let fenceChar = "";
  let fenceLen = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fenceChar) {
      const closeMatch = line.match(/^(?:>\s*)* {0,3}(`{3,}|~{3,})[ \t]*$/);
      if (closeMatch && closeMatch[1][0] === fenceChar && closeMatch[1].length >= fenceLen) {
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
function extensionFromName(name) {
  const clean = String(name || "").split(/[?#]/)[0].trim();
  const dot = clean.lastIndexOf(".");
  if (dot <= 0 || dot >= clean.length - 1) return "";
  return clean.slice(dot + 1).toLowerCase();
}
function extensionFromNameOrMime(name, mime) {
  const fromName = extensionFromName(name);
  if (fromName) return fromName;
  const type = String(mime || "").toLowerCase().trim();
  if (type.includes("/")) {
    const subtype = type.split("/")[1].split(";")[0].split("+")[0];
    if (subtype) return subtype === "jpeg" ? "jpg" : subtype;
  }
  return "";
}
function formatFromUrl(url) {
  const clean = String(url || "").split(/[?#]/)[0];
  const tail = clean.split("/").pop() || "";
  return extensionFromName(tail) || "url";
}
function dedupeMediaItems(items, keyFn) {
  const source = Array.isArray(items) ? items : [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const item of source) {
    const key = keyFn ? keyFn(item) : `${item?.type || ""}|${item?.url || item?.src || ""}|${item?.uuid || ""}`;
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
    if ((host === "www.amplenote.com" || host === "amplenote.com") && /^\/notes(?:\/|$)/i.test(parsed.pathname)) {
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
        if (ch === "\n" || ch === " " || ch === "	") break;
        k++;
      }
      dest = markdown.slice(start, k);
    }
    while (k < len && /\s/.test(markdown[k])) k++;
    if (k < len && (markdown[k] === '"' || markdown[k] === "'" || markdown[k] === "(")) {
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
function splitImagesByHost(imagesAPI) {
  const ampleNoteImages = [];
  const nonAmpleNoteImages = [];
  for (const image of Array.isArray(imagesAPI) ? imagesAPI : []) {
    if (typeof image?.src !== "string") continue;
    let isAmplenote = false;
    try {
      const parsed = new URL(image.src);
      isAmplenote = (parsed.protocol === "https:" || parsed.protocol === "http:") && AMPLENOTE_IMAGES_HOSTS.includes(parsed.hostname.toLowerCase());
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
function extractVideos(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const videos = [...cleaned.matchAll(getVideoRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: String(match[3] || "").toLowerCase()
  }));
  return dedupeMediaItems(videos, (video) => video.url);
}
function extractExternalLinks(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const links = parseMarkdownLinks(cleaned).map((link) => ({
    name: link.name,
    url: link.url
  }));
  return dedupeMediaItems(links, (link) => link.url);
}
function extractDownloadLinks(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const links = parseMarkdownLinks(cleaned).map((link) => ({
    name: link.name,
    url: link.url,
    format: formatFromUrl(link.url),
    type: "Link"
  }));
  return dedupeMediaItems(links, (link) => link.url);
}
function countAttachmentsByExtension(attachmentsAPI) {
  const counts = {
    xlsx: [],
    xls: [],
    docx: [],
    doc: [],
    pptx: [],
    ppt: [],
    pdf: [],
    json: []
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
function isAudioAttachment(attachment) {
  if (!attachment) return false;
  const ext = extensionFromName(attachment.name);
  const mime = String(attachment.type || attachment.mime || "").toLowerCase().trim();
  if (ext === "aac" || ext === "mid" || ext === "m4a" || ext === "mp3" || ext === "mpeg" || ext === "ogg" || ext === "wav" || ext === "flac") {
    return true;
  }
  if (ext === "mp4" && mime.startsWith("audio/")) return true;
  return !ext && mime.startsWith("audio/");
}
function countAudioByFormat(attachmentsAPI) {
  const counts = {
    aac: [],
    mid: [],
    m4a: [],
    mp3: [],
    mpeg: [],
    mp4: [],
    ogg: [],
    wav: [],
    flac: []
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
function countImagesByExtension(imagesAPI) {
  const counts = {
    jpg: [],
    png: [],
    gif: [],
    bmp: [],
    webp: [],
    others: []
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
function countVideosByFormat(videos) {
  const counts = {
    mp4: [],
    mov: [],
    mpg: [],
    webm: []
  };
  for (const video of Array.isArray(videos) ? videos : []) {
    const fmt = String(video?.format || "").toLowerCase();
    if (Object.prototype.hasOwnProperty.call(counts, fmt)) {
      counts[fmt].push(video);
    }
  }
  return counts;
}
function mapAttachmentItems(attachmentsAPI) {
  const mapped = (Array.isArray(attachmentsAPI) ? attachmentsAPI : []).filter(
    (link) => link && typeof link.uuid === "string" && link.uuid.trim()
  ).map((link) => {
    const name = String(link?.name || "");
    return {
      name,
      url: `attachment://${link.uuid}`,
      format: extensionFromNameOrMime(name, link?.type),
      type: "Attachment"
    };
  });
  return dedupeMediaItems(mapped, (item) => item.url);
}
function mapImageItems(imagesAPI) {
  const mapped = (Array.isArray(imagesAPI) ? imagesAPI : []).map((link) => {
    const src = String(link?.src || "");
    const cleanSrc = src.split(/[?#]/)[0];
    const name = cleanSrc.split("/").pop() || src;
    return {
      name,
      url: src,
      format: extensionFromName(name),
      type: "Image"
    };
  });
  return dedupeMediaItems(mapped, (item) => item.url);
}
function mapVideoItems(markdown) {
  const cleaned = stripCodeContent(markdown);
  if (!cleaned) return [];
  const videos = [...cleaned.matchAll(getVideoRegex())].map((match) => ({
    name: match[1],
    url: match[2],
    format: String(match[3] || "").toLowerCase(),
    type: "Video"
  }));
  return dedupeMediaItems(videos, (item) => item.url);
}

// anp-14-media-manager/lib/utils/formatters.js
function decodeHtmlEntities(str) {
  return String(str || "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#(?:39|x27);/gi, "'").replace(/&#(\d+);/g, (_, code) => {
    const n = Number(code);
    return Number.isFinite(n) && n >= 0 && n <= 1114111 ? String.fromCodePoint(n) : _;
  }).replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
    const n = parseInt(hex, 16);
    return Number.isFinite(n) && n >= 0 && n <= 1114111 ? String.fromCodePoint(n) : _;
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
function cleanDisplayText(value, options = {}) {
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
function convertBrackets(inputString) {
  return String(inputString ?? "").replace(/]\s*\[/g, ",");
}
function getDownloadHeader(dwFormat) {
  if (dwFormat === "download_md") {
    return `|Note Name|Note UUID|Note Tags|Media Name|Media URL|Media Format|Media Type|Media Type Selection|
|---|---|---|---|---|---|---|---|
`;
  }
  if (dwFormat === "download_csv") {
    return `Note Name,Note UUID,Note Tags,Media Name,Media URL,Media Format,Media Type,Media Type Selection
`;
  }
  return "";
}
function sanitizeCsvCell(value) {
  const text = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
function escapeMarkdownTableCell(value) {
  return String(value ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}
function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.filter((tag) => tag != null && String(tag).trim()).map(String);
  }
  if (typeof tags === "string") {
    return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  }
  return [];
}
function formatDownloadEntries(items, note, dwFormat, objectType) {
  if (!Array.isArray(items) || items.length === 0) return "";
  const cleanNoteName = cleanDisplayText(note.name, { stripInlineMarkdown: true }) || String(note.name ?? "");
  const noteTags = normalizeTags(note.tags);
  const noteTagsText = noteTags.join(", ");
  const cleanItemName = (link) => {
    const isFile = link.type === "Image" || link.type === "Video" || link.type === "Attachment";
    const stripMd = link.type === "Link" || link.type === "Video";
    return cleanDisplayText(link.name, {
      decodeUrl: isFile,
      stripInlineMarkdown: stripMd
    }) || String(link.name ?? "");
  };
  const linkFormat = (link) => link.format == null || link.format === "" ? "" : String(link.format);
  if (dwFormat === "download_md") {
    const rows = items.map((link) => {
      const cells = [
        cleanNoteName,
        note.uuid,
        noteTagsText,
        cleanItemName(link),
        link.url,
        linkFormat(link) || "\u2014",
        link.type,
        objectType
      ];
      return `|${cells.map(escapeMarkdownTableCell).join("|")}|`;
    }).join("\n");
    return `${rows}
`;
  }
  if (dwFormat === "download_csv") {
    const rows = items.map(
      (link) => [
        cleanNoteName,
        note.uuid,
        noteTagsText,
        cleanItemName(link),
        link.url,
        linkFormat(link),
        link.type,
        objectType
      ].map(sanitizeCsvCell).join(",")
    ).join("\n");
    return `${rows}
`;
  }
  if (dwFormat === "download_txt") {
    const rows = items.map(
      (link) => `
Note Name: ${cleanNoteName},
Note UUID: ${note.uuid},
Note Tags: ${noteTagsText},
Link Name: ${cleanItemName(link)},
Link URL: ${link.url},
Link Format: ${linkFormat(link) || "\u2014"},
Link Type: ${link.type},
Object Type: ${objectType}
`
    ).join("\n");
    return `${rows}
`;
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
      objectType
    }));
    return `${JSON.stringify(jsonLinks, null, 2)}
`;
  }
  return "";
}

// anp-14-media-manager/lib/utils/cacheUtils.js
var CACHE_SCHEMA_VERSION = 1;
var inMemoryMediaCache = null;
function loadMediaCache(key = CACHE_KEYS.MEDIA_DATA) {
  if (inMemoryMediaCache && key === CACHE_KEYS.MEDIA_DATA) {
    return inMemoryMediaCache;
  }
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      const raw = globalThis.localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        if (key === CACHE_KEYS.MEDIA_DATA) {
          inMemoryMediaCache = parsed;
        }
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[Media Cache] Failed to read localStorage:", err);
  }
  return null;
}
function saveMediaCache(items, refreshedAt = (/* @__PURE__ */ new Date()).toISOString(), meta = {}, key = CACHE_KEYS.MEDIA_DATA) {
  const payload = {
    schemaVersion: CACHE_SCHEMA_VERSION,
    items: Array.isArray(items) ? items : [],
    refreshedAt,
    noteCount: Number.isFinite(meta.noteCount) ? meta.noteCount : 0,
    failedCount: Number.isFinite(meta.failedCount) ? meta.failedCount : 0
  };
  if (key === CACHE_KEYS.MEDIA_DATA) {
    inMemoryMediaCache = payload;
  }
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.setItem(key, JSON.stringify(payload));
    }
  } catch (err) {
    const isQuota = err && (err.name === "QuotaExceededError" || err.code === 22 || err.code === 1014);
    if (isQuota) {
      try {
        const trimmed = payload.items.map((it) => {
          const slim = { ...it };
          delete slim.tagsList;
          delete slim.noteUrl;
          return slim;
        });
        globalThis.localStorage.setItem(
          key,
          JSON.stringify({ ...payload, items: trimmed, degraded: true })
        );
        payload.degraded = true;
      } catch (retryErr) {
        console.warn(
          "[Media Cache] Cache exceeds localStorage quota; keeping in-memory only:",
          retryErr
        );
        payload.degraded = true;
      }
    } else {
      console.warn("[Media Cache] Failed to write localStorage:", err);
    }
  }
  return payload;
}
function clearMediaCache(key = CACHE_KEYS.MEDIA_DATA) {
  if (key === CACHE_KEYS.MEDIA_DATA) {
    inMemoryMediaCache = null;
  }
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.removeItem(key);
    }
  } catch (err) {
    console.warn("[Media Cache] Failed to clear localStorage:", err);
  }
}
function normalizeTagFilter(value) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  const tags = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    for (const part of item.split(",").map((s) => s.trim()).filter(Boolean)) {
      if (!tags.includes(part)) tags.push(part);
    }
  }
  return tags;
}
function tagListMatches(itemTags, targetTag) {
  return itemTags.some((t) => t === targetTag || t.startsWith(`${targetTag}/`));
}
function groupCachedMediaByNote(tagNamesOr, tagNamesAnd, options = {}) {
  const cached = loadMediaCache();
  if (!cached || !Array.isArray(cached.items) || cached.items.length === 0) {
    return null;
  }
  if (cached.degraded) return null;
  if (cached.schemaVersion !== CACHE_SCHEMA_VERSION) return null;
  const maxAgeMs = Number.isFinite(options.maxAgeMs) ? options.maxAgeMs : CACHE_STALE_AFTER_MS;
  if (maxAgeMs > 0 && cached.refreshedAt) {
    const refreshed = new Date(cached.refreshedAt).getTime();
    if (Number.isFinite(refreshed) && Date.now() - refreshed > maxAgeMs) {
      return null;
    }
  }
  const tagsOr = normalizeTagFilter(tagNamesOr);
  const tagsAnd = normalizeTagFilter(tagNamesAnd);
  const byNote = /* @__PURE__ */ new Map();
  for (const item of cached.items) {
    const itemTags = Array.isArray(item?.tagsList) ? item.tagsList : [];
    if (tagsOr.length > 0 && !tagsOr.some((t) => tagListMatches(itemTags, t))) {
      continue;
    }
    if (tagsAnd.length > 0 && !tagsAnd.every((t) => tagListMatches(itemTags, t))) {
      continue;
    }
    const uuid = String(item?.noteUuid || "");
    if (!uuid) continue;
    let bucket = byNote.get(uuid);
    if (!bucket) {
      bucket = {
        uuid,
        name: String(item.noteName || "Untitled Note"),
        tags: itemTags,
        created: String(item.created || ""),
        updated: String(item.updated || ""),
        attachments: [],
        images: [],
        videos: [],
        links: []
      };
      byNote.set(uuid, bucket);
    }
    if (item.type === "Attachment") {
      bucket.attachments.push({
        name: item.name,
        uuid: item.uuid,
        ...item.mime ? { type: item.mime } : {}
      });
    } else if (item.type === "Image") {
      bucket.images.push({ src: item.url });
    } else if (item.type === "Video") {
      bucket.videos.push({
        name: item.name,
        url: item.url,
        format: item.format || ""
      });
    } else if (item.type === "Link") {
      bucket.links.push({ name: item.name, url: item.url });
    }
  }
  return [...byNote.values()].sort(
    (a, b) => a.name.toUpperCase().localeCompare(b.name.toUpperCase())
  );
}

// anp-14-media-manager/lib/ui/reportTemplates.js
var dashOrCount = (count) => count === 0 ? 0 : count;
var safeNoteTitle = (name) => escapeMarkdownTableCell(
  cleanDisplayText(name, { stripInlineMarkdown: true }) || "Untitled Note"
);
var safeTags = (tags) => {
  const text = Array.isArray(tags) ? tags.filter(Boolean).join(", ") : String(tags ?? "");
  return escapeMarkdownTableCell(text);
};
function buildBasicReportHeader(tagNamesAnd, tagNamesOr) {
  return `
# Welcome to your Markdown Media Manager: Report (Basic). <!-- {"collapsed":true} -->
Here you can find the count of All Basic Media in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- (1) \`Attachments [Through API]\`, 
- (2) \`All Images [Through API]\`, (3) \`Amplenote Images [Images hosted by Amplenote]\`, (4) \`Non-Amplenote Hosted Images [Images hosted on the Web]\`, 
- (5) \`Amplenote Videos [Videos hosted by Amplenote]\`, 
- (6) \`Links [Normal Non-Amplenote links].\`
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`Attachments\` \u{1F4C3} | \`Images\` \u{1F5BC}\uFE0F | \`Amplenote Images\` \u2601\uFE0F | \`Non-Amplenote Images\` \u{1F310} | \`Amplenote Videos\` \u{1F39E}\uFE0F | \`Links\` \u{1F517} |
|---------|---------|---------------|-----------|---------------------|------------------------|---------------------|----------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildBasicReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.attachments)} | ${dashOrCount(counts.images)} | ${dashOrCount(counts.ampleNoteImages)} | ${dashOrCount(counts.nonAmpleNoteImages)} | ${dashOrCount(counts.videos)} | ${dashOrCount(counts.links)} |
`;
}
function buildBasicReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}
function buildAttachmentsReportHeader(tagNamesAnd, tagNamesOr) {
  return `
# Welcome to your Markdown Media Manager: Report (Advanced - Attachments). <!-- {"collapsed":true} -->
Here you can find the count of All Attachments in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.xlsx\`** \u{1F7E9} | **\`.xls\`** \u{1F7E9} \u2014 Excel Spreadsheet files, commonly used for storing data in tabular form, calculations, charts, and pivot tables.
- **\`.docx\`** \u{1F7E6} | **\`.doc\`** \u{1F7E6} \u2014 Microsoft Word documents, frequently used for creating text documents with formatting, images, and other media.
- **\`.pptx\`** \u{1F7E7} | **\`.ppt\`** \u{1F7E7} \u2014 PowerPoint presentations, used for creating slide shows with text, images, and multimedia elements.
- **\`.pdf\`** \u{1F7E0} \u2014 Portable Document Format, a widely-used format for presenting documents that appear the same across different devices.
- **\`.json\`** \u{1F7E8} \u2014 JSON data files.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`.xlsx\` \u{1F7E9} | \`.xls\` \u{1F7E9} | \`.docx\` \u{1F7E6} | \`.doc\` \u{1F7E6} | \`.pptx\` \u{1F7E7} | \`.ppt\` \u{1F7E7} | \`.pdf\` \u{1F7E0} | \`.json\` \u{1F7E8} |
|---------|---------|----------|---------|----------|--------|----------|---------|---------|----------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildAttachmentsReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.xlsx.length)} | ${dashOrCount(counts.xls.length)} | ${dashOrCount(counts.docx.length)} | ${dashOrCount(counts.doc.length)} | ${dashOrCount(counts.pptx.length)} | ${dashOrCount(counts.ppt.length)} | ${dashOrCount(counts.pdf.length)} | ${dashOrCount((counts.json || []).length)} |
`;
}
function buildAttachmentsReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}
function buildImagesReportHeader(tagNamesAnd, tagNamesOr) {
  return `
# Welcome to your Markdown Media Manager: Report (Advanced - Images). <!-- {"collapsed":true} -->
Here you can find the count of most common Image extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.jpg\`** \u{1F5BC}\uFE0F | **\`.jpeg\`** \u{1F5BC}\uFE0F \u2014 JPEG image files, commonly used for photographs and web images, providing good compression with decent quality.
- **\`.png\`** \u{1F5BC}\uFE0F \u2014 PNG image files, often used for web graphics and images requiring transparency, with lossless compression.
- **\`.gif\`** \u{1F39E}\uFE0F \u2014 GIF image files, popular for simple animations and web graphics, limited to 256 colors.
- **\`.bmp\`** \u{1F5BC}\uFE0F \u2014 BMP files, uncompressed and typically large, used for storing high-quality images in older systems.
- **\`.webp\`** \u{1F5BC}\uFE0F \u2014 WebP image files, modern format with strong compression and transparency support.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`.jpg/.jpeg\` \u{1F5BC}\uFE0F | \`.png\` \u{1F5BC}\uFE0F | \`.gif\` \u{1F39E}\uFE0F | \`.bmp\` \u{1F5BC}\uFE0F | \`.webp\` \u{1F5BC}\uFE0F | \`Others\` \u{1F5BC}\uFE0F |
|---------|---------|------------|------|------|------|-------|--------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildImagesReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.jpg.length)} | ${dashOrCount(counts.png.length)} | ${dashOrCount(counts.gif.length)} | ${dashOrCount(counts.bmp.length)} | ${dashOrCount((counts.webp || []).length)} | ${dashOrCount(counts.others.length)} |
`;
}
function buildImagesReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}
function buildVideosReportHeader(tagNamesAnd, tagNamesOr) {
  return `
# Welcome to your Markdown Media Manager: Report (Advanced - Videos). <!-- {"collapsed":true} -->
Here you can find the count of most common Video extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.mp4\` \u{1F3A5}** \u2014 Video file formats commonly used for storing digital video. MP4 is widely supported across platforms.
- **\`.mov\` \u{1F3A5}** \u2014 MOV is primarily used by Apple's QuickTime.
- **\`.mpg\` \u{1F39E}\uFE0F** \u2014 A standard format for video compression and distribution, particularly for DVDs and digital broadcasting.
- **\`.webm\` \u{1F3AC}** \u2014 An open-source, royalty-free format designed for delivering high-quality video through web browsers.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`.mp4\` \u{1F3A5} | \`.mov\` \u{1F3A5} | \`.mpg\` \u{1F39E}\uFE0F | \`.webm\` \u{1F3AC} |
|---------|---------|---------|--------|---------|----------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildVideosReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.mp4.length)} | ${dashOrCount(counts.mov.length)} | ${dashOrCount(counts.mpg.length)} | ${dashOrCount(counts.webm.length)} |
`;
}
function buildVideosReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}
function buildAudioReportHeader(tagNamesAnd, tagNamesOr) {
  return `
# Welcome to your Markdown Media Manager: Report (Advanced - Audio). <!-- {"collapsed":true} -->
Here you can find the count of supported Audio attachment extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.aac\`**, **\`.mid\`**, **\`.m4a\`**, **\`.mp3\`**, **\`.mpeg\`**, **\`.mp4\`** (audio MIME), **\`.ogg\`**, **\`.wav\`**, **\`.flac\`**
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`.aac\` \u{1F3B5} | \`.mid\` \u{1F3B5} | \`.m4a\` \u{1F3B5} | \`.mp3\` \u{1F3B5} | \`.mpeg\` \u{1F3B5} | \`.mp4\` \u{1F3B5} | \`.ogg\` \u{1F3B5} | \`.wav\` \u{1F3B5} | \`.flac\` \u{1F3B5} |
|---------|---------|---------|---------|---------|---------|----------|---------|---------|---------|----------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildAudioReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount((counts.aac || []).length)} | ${dashOrCount((counts.mid || []).length)} | ${dashOrCount((counts.m4a || []).length)} | ${dashOrCount((counts.mp3 || []).length)} | ${dashOrCount((counts.mpeg || []).length)} | ${dashOrCount((counts.mp4 || []).length)} | ${dashOrCount((counts.ogg || []).length)} | ${dashOrCount((counts.wav || []).length)} | ${dashOrCount((counts.flac || []).length)} |
`;
}
function buildAudioReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}
function buildListHeader(objectType, listFormat, tagNamesAnd, tagNamesOr) {
  if (objectType === "all-attachments") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Attachments in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.xlsx\`** \u{1F7E9} | **\`.xls\`** \u{1F7E9} \u2014 Excel Spreadsheet files, commonly used for storing data in tabular form, calculations, charts, and pivot tables.
- **\`.docx\`** \u{1F7E6} | **\`.doc\`** \u{1F7E6} \u2014 Microsoft Word documents, frequently used for creating text documents with formatting, images, and other media.
- **\`.pptx\`** \u{1F7E7} | **\`.ppt\`** \u{1F7E7} \u2014 PowerPoint presentations, used for creating slide shows with text, images, and multimedia elements.
- **\`.pdf\`** \u{1F7E0} \u2014 Portable Document Format, a widely-used format for presenting documents that appear the same across different devices.
> **Object Type Selection:** Attachments.
> **Note:** Using the Link Option, you can \`download\` the Attachment.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
`;
  }
  if (objectType === "all-images") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Images in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.jpg\`** \u{1F5BC}\uFE0F | **\`.jpeg\`** \u{1F5BC}\uFE0F \u2014 JPEG image files, commonly used for photographs and web images, providing good compression with decent quality.
- **\`.png\`** \u{1F5BC}\uFE0F \u2014 PNG image files, often used for web graphics and images requiring transparency, with lossless compression.
- **\`.gif\`** \u{1F39E}\uFE0F \u2014 GIF image files, popular for simple animations and web graphics, limited to 256 colors.
- **\`.bmp\`** \u{1F5BC}\uFE0F \u2014 BMP files, uncompressed and typically large, used for storing high-quality images in older systems.
> **Object Type Selection:** Images.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
`;
  }
  if (objectType === "all-videos") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Videos in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.mp4\` \u{1F3A5}** \u2014 Video file formats commonly used for storing digital video. MP4 is widely supported across platforms.
- **\`.mov\` \u{1F3A5}** \u2014 MOV is primarily used by Apple's QuickTime.
- **\`.mpg\` \u{1F39E}\uFE0F** \u2014 A standard format for video compression and distribution, particularly for DVDs and digital broadcasting.
- **\`.webm\` \u{1F3AC}** \u2014 An open-source, royalty-free format designed for delivering high-quality video through web browsers.
> **Object Type Selection:** Videos.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
`;
  }
  if (objectType === "all-audio") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Audio attachments in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.aac\`**, **\`.mid\`**, **\`.m4a\`**, **\`.mp3\`**, **\`.mpeg\`**, **\`.mp4\`** (audio MIME), **\`.ogg\`**, **\`.wav\`**, **\`.flac\`**
> **Object Type Selection:** Audio.
> **Note:** Using the Link Option, you can \`download\` the Audio attachment.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
`;
  }
  if (objectType === "all-links") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Links in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`).
> **Object Type Selection:** Links.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
`;
  }
  return "";
}
function buildNoteSectionHeader(note) {
  return `## Note: [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) <!-- {"collapsed":true} -->

<mark>Tags:</mark> ${safeTags(note.tags)}

<mark>Created:</mark> ${formatDateTime(note.created)}

<mark>Updated:</mark> ${formatDateTime(note.updated)}

${HORIZONTAL_LINE}
`;
}

// anp-14-media-manager/lib/api/notesApi.js
var SAFE_IDENTIFIER_PATTERN = /^(?:local-)?[A-Za-z0-9][A-Za-z0-9_-]*$/;
function isValidUuid(value, options = {}) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 80) return false;
  const { allowLocal = true } = options;
  return (allowLocal ? NOTE_UUID_REGEX : UUID_REGEX).test(trimmed);
}
function assertUUID(uuid, label = "noteUUID") {
  if (typeof uuid !== "string" || !uuid.trim() || uuid.length > 80 || !SAFE_IDENTIFIER_PATTERN.test(uuid)) {
    throw new Error(
      `Invalid ${label}: expected a non-empty identifier without path characters.`
    );
  }
}
function yieldToEventLoop() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
function normalizeTagValues(value) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  const tags = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    for (const tag of item.split(",").map((part) => part.trim()).filter(Boolean)) {
      if (!tags.includes(tag)) tags.push(tag);
    }
  }
  return tags;
}
function setPluginStatus(app, message) {
  if (typeof app?.context?.setStatus === "function") {
    app.context.setStatus(message);
  }
}
function getPluginUuid(app) {
  return app?.context?.pluginUUID;
}
async function findNoteByUuid(app, uuid) {
  if (!uuid || typeof uuid !== "string") {
    return null;
  }
  try {
    return await app.findNote({ uuid });
  } catch (err) {
    console.error(`Failed to find note ${uuid}:`, err);
    throw err;
  }
}
async function fetchFilteredNotes(app, tagNamesOr, tagNamesAnd) {
  const tagsOr = normalizeTagValues(tagNamesOr);
  const tagsAnd = normalizeTagValues(tagNamesAnd);
  try {
    let matched = null;
    if (tagsOr.length === 0 && tagsAnd.length === 0) {
      const vaultNotes = await app.filterNotes({ group: "^vault" });
      matched = /* @__PURE__ */ new Map();
      for (const note of vaultNotes || []) {
        if (note?.uuid && !matched.has(note.uuid)) matched.set(note.uuid, note);
      }
    } else {
      const collectByTag = async (tag) => {
        const notes = await app.filterNotes({ tag });
        const byUuid = /* @__PURE__ */ new Map();
        for (const note of notes || []) {
          if (note?.uuid) byUuid.set(note.uuid, note);
        }
        return byUuid;
      };
      for (const tag of tagsOr) {
        const notes = await collectByTag(tag);
        if (matched === null) {
          matched = notes;
        } else {
          for (const [uuid, note] of notes) matched.set(uuid, note);
        }
      }
      if (tagsAnd.length > 0) {
        let andMatched = null;
        for (const tag of tagsAnd) {
          const notes = await collectByTag(tag);
          if (andMatched === null) {
            andMatched = notes;
          } else {
            andMatched = new Map(
              [...andMatched].filter(([uuid]) => notes.has(uuid))
            );
          }
        }
        if (matched === null) {
          matched = andMatched;
        } else {
          matched = new Map(
            [...matched].filter(([uuid]) => andMatched.has(uuid))
          );
        }
      }
    }
    const uniqueNotes = matched ? [...matched.values()] : [];
    uniqueNotes.sort((a, b) => {
      const nameA = (a.name || "").toUpperCase();
      const nameB = (b.name || "").toUpperCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;
      return 0;
    });
    return uniqueNotes;
  } catch (err) {
    console.error("Failed to filter notes:", err);
    throw err;
  }
}
async function createReportNote(app, noteName, tagName, content) {
  try {
    const noteUUID = await app.createNote(noteName, tagName);
    await app.replaceNoteContent({ uuid: noteUUID }, content);
    return noteUUID;
  } catch (err) {
    console.error(`Failed to create report note "${noteName}":`, err);
    throw err;
  }
}
async function navigateToNote(app, noteUUID) {
  assertUUID(noteUUID);
  try {
    await app.navigate(
      `https://www.amplenote.com/notes/${encodeURIComponent(noteUUID)}`
    );
  } catch (err) {
    console.error(`Failed to navigate to note ${noteUUID}:`, err);
    throw err;
  }
}
async function getNoteContentByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    return await app.getNoteContent({ uuid });
  } catch (err) {
    console.error(`Failed to get content for note ${uuid}:`, err);
    throw err;
  }
}
async function getNoteAttachmentsByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    const attachments = await app.getNoteAttachments({ uuid });
    return Array.isArray(attachments) ? attachments : [];
  } catch (err) {
    console.error(`Failed to get attachments for note ${uuid}:`, err);
    throw err;
  }
}
async function getNoteImagesByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    const images = await app.getNoteImages({ uuid });
    return Array.isArray(images) ? images : [];
  } catch (err) {
    console.error(`Failed to get images for note ${uuid}:`, err);
    throw err;
  }
}
async function getAttachmentURLByUUID(app, uuid) {
  assertUUID(uuid, "attachmentUUID");
  try {
    return await app.getAttachmentURL(uuid);
  } catch (err) {
    console.error(`Failed to get URL for attachment ${uuid}:`, err);
    throw err;
  }
}
async function openFullScreenViewer(app, initialArgs = {}) {
  if (typeof app?.openEmbed !== "function") {
    throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
  }
  await app.openEmbed({ view: "fullscreen", ...initialArgs });
  const pluginUUID = getPluginUuid(app);
  if (pluginUUID && typeof app.navigate === "function") {
    try {
      await app.navigate(
        `https://www.amplenote.com/notes/plugins/${encodeURIComponent(pluginUUID)}`
      );
    } catch (err) {
      console.warn(
        "[Media Manager] Optional navigate after openEmbed failed:",
        err
      );
    }
  }
}
function getHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}
function isAmplenoteImageUrl(url) {
  const host = getHostname(url).toLowerCase();
  return AMPLENOTE_IMAGES_HOSTS.includes(host);
}
async function scanNotesMedia(app, options = {}) {
  const { noteUuid = "", tagNamesOr = "", tagNamesAnd = "" } = options;
  let notes = [];
  if (noteUuid) {
    const single = await findNoteByUuid(app, noteUuid);
    notes = single ? [single] : [];
  } else {
    notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  }
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  let failedCount = 0;
  const pushUnique = (item) => {
    const key = `${item.noteUuid}|${item.type}|${item.url}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push(item);
  };
  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    try {
      const results = await Promise.allSettled([
        getNoteContentByUUID(app, note.uuid),
        getNoteAttachmentsByUUID(app, note.uuid),
        getNoteImagesByUUID(app, note.uuid)
      ]);
      const rejected = results.filter((r) => r.status === "rejected");
      if (rejected.length === results.length) {
        failedCount += 1;
        console.error(
          "[Media Manager] Error scanning note:",
          note?.uuid,
          rejected.map((r) => r.reason)
        );
      } else {
        if (rejected.length > 0) {
          console.warn(
            "[Media Manager] Partial media scan for note:",
            note?.uuid,
            rejected.map((r) => r.reason)
          );
        }
        const markdown = results[0].status === "fulfilled" ? String(results[0].value ?? "") : "";
        const attachmentsAPI = results[1].status === "fulfilled" && Array.isArray(results[1].value) ? results[1].value : [];
        const imagesAPI = results[2].status === "fulfilled" && Array.isArray(results[2].value) ? results[2].value : [];
        const noteName = note.name || "Untitled Note";
        const noteUrl = `https://www.amplenote.com/notes/${encodeURIComponent(note.uuid)}`;
        const tagsList = Array.isArray(note.tags) ? [...new Set(note.tags.filter(Boolean).map(String))] : [];
        const base = {
          noteName,
          noteUuid: note.uuid,
          noteUrl,
          tagsList,
          created: note.created ? String(note.created) : "",
          updated: note.updated ? String(note.updated) : ""
        };
        for (const att of attachmentsAPI) {
          const uuid = String(att?.uuid || "").trim();
          if (!uuid) continue;
          const name = String(att?.name || "Attachment");
          pushUnique({
            ...base,
            name,
            url: `attachment://${uuid}`,
            uuid,
            format: extensionFromNameOrMime(name, att?.type),
            ...att?.type ? { mime: String(att.type) } : {},
            type: "Attachment",
            host: "amplenote-attachment",
            isAmplenote: true
          });
        }
        for (const img of imagesAPI) {
          const src = String(img?.src || "");
          if (!src) continue;
          const cleanSrc = src.split(/[?#]/)[0];
          const name = cleanSrc.split("/").pop() || src;
          const isAmplenote = isAmplenoteImageUrl(src);
          pushUnique({
            ...base,
            name,
            url: src,
            uuid: "",
            format: extensionFromName(name),
            type: "Image",
            host: isAmplenote ? "images.amplenote.com" : getHostname(src),
            isAmplenote
          });
        }
        const videos = extractVideos(markdown);
        for (const vid of videos) {
          const cleanUrl = vid.url.split(/[?#]/)[0];
          pushUnique({
            ...base,
            name: vid.name || cleanUrl.split("/").pop() || "Video",
            url: vid.url,
            uuid: "",
            format: String(vid.format || "").toLowerCase(),
            type: "Video",
            host: getHostname(vid.url) || "images.amplenote.com",
            isAmplenote: isAmplenoteImageUrl(vid.url)
          });
        }
        const links = extractExternalLinks(markdown);
        for (const lnk of links) {
          const url = String(lnk?.url || "");
          if (!url) continue;
          pushUnique({
            ...base,
            name: lnk.name || url,
            url,
            uuid: "",
            format: formatFromUrl(url),
            type: "Link",
            host: getHostname(url),
            isAmplenote: false
          });
        }
      }
    } catch (err) {
      failedCount += 1;
      console.error("[Media Manager] Error scanning note:", note?.uuid, err);
    }
    if ((i + 1) % SCAN_BATCH_SIZE === 0) {
      await yieldToEventLoop();
    }
  }
  return {
    items,
    noteCount: notes.length,
    failedCount
  };
}

// anp-14-media-manager/lib/api/auditApi.js
async function logAuditEntry(app, auditReport) {
  try {
    let auditNoteUUID = await app.settings?.[AUDIT_SETTING_KEY];
    if (auditNoteUUID && typeof app.findNote === "function") {
      try {
        const existing = await app.findNote({ uuid: auditNoteUUID });
        if (!existing) {
          console.warn(
            `[Media Manager] Stored audit note UUID "${auditNoteUUID}" did not resolve; recreating.`
          );
          auditNoteUUID = null;
        }
      } catch (lookupErr) {
        console.warn(
          `[Media Manager] Audit note lookup failed for "${auditNoteUUID}"; attempting to append anyway.`,
          lookupErr
        );
      }
    }
    if (!auditNoteUUID) {
      auditNoteUUID = await app.createNote(AUDIT_NOTE_NAME, REPORT_TAG);
      await app.setSetting(AUDIT_SETTING_KEY, auditNoteUUID);
    }
    await app.insertNoteContent({ uuid: auditNoteUUID }, auditReport, {
      atEnd: true
    });
  } catch (err) {
    console.error("Failed to write Media Manager audit log:", err);
  }
}

// anp-14-media-manager/lib/api/downloadHelper.js
var WINDOWS_RESERVED_NAME = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
var MAX_FILENAME_LENGTH = 200;
function buildProxiedFetchUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      return "";
    }
    if (parsed.username || parsed.password || parsed.port) {
      return "";
    }
    if (CORS_PROXY_HOSTS.has(parsed.hostname.toLowerCase())) {
      const proxyURL = new URL(CORS_PROXY_URL);
      proxyURL.searchParams.set("apiurl", parsed.href);
      return proxyURL.toString();
    }
    return parsed.href;
  } catch {
    return "";
  }
}
function stripUnsafeFilenameChars(value) {
  let out = "";
  for (const ch of String(value ?? "")) {
    const code = ch.codePointAt(0);
    if (code <= 31 || /[<>:"/\\|?*]/.test(ch)) {
      out += "_";
    } else {
      out += ch;
    }
  }
  return out;
}
function sanitizeDownloadFilename(name, fallback = "media") {
  let cleaned = stripUnsafeFilenameChars(name).replace(/\.{2,}/g, ".").replace(/^\.+/, "").trim().replace(/[. ]+$/g, "");
  if (!cleaned) cleaned = fallback;
  if (WINDOWS_RESERVED_NAME.test(cleaned)) {
    cleaned = "_" + cleaned;
  }
  if (cleaned.length > MAX_FILENAME_LENGTH) {
    const dot = cleaned.lastIndexOf(".");
    const extension = dot > 0 && cleaned.length - dot <= 16 ? cleaned.slice(dot) : "";
    cleaned = cleaned.slice(0, MAX_FILENAME_LENGTH - extension.length) + extension;
  }
  cleaned = cleaned.replace(/[. ]+$/g, "");
  return cleaned || fallback;
}
async function saveRemoteUrlViaHost(app, targetUrl, filename) {
  const safeName = sanitizeDownloadFilename(filename, "media");
  const fetchUrl = buildProxiedFetchUrl(targetUrl);
  if (!fetchUrl) {
    return { ok: false, reason: "Invalid or unsupported media URL." };
  }
  if (typeof app?.saveFile !== "function") {
    return {
      ok: false,
      reason: "app.saveFile API is unavailable in this Amplenote client.",
      fallbackUrl: fetchUrl
    };
  }
  const response = await fetch(fetchUrl);
  if (!response.ok) {
    return {
      ok: false,
      reason: `Download failed with HTTP ${response.status}`
    };
  }
  const blob = await response.blob();
  await app.saveFile(blob, safeName);
  return {
    ok: true,
    filename: safeName,
    size: typeof blob.size === "number" ? blob.size : 0,
    method: "saveFile"
  };
}
async function downloadTextFile(resultText, filename, timestamp, app) {
  const { YYMMDD, HHMMSS } = timestamp;
  const fullName = `${YYMMDD}_${HHMMSS}_${filename}`;
  const blob = new Blob([resultText], { type: "text/plain;charset=utf-8" });
  if (typeof app?.saveFile === "function") {
    await app.saveFile(blob, fullName);
    return;
  }
  const objectURL = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectURL;
  link.download = fullName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => {
    try {
      URL.revokeObjectURL(objectURL);
    } catch {
    }
  }, 1500);
}
function triggerAttachmentDownload(attachmentURL) {
  let parsed;
  try {
    parsed = new URL(attachmentURL);
  } catch {
    return;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;
  const a = document.createElement("a");
  a.href = parsed.href;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// anp-14-media-manager/lib/features/report.js
var VALID_OBJECT_TYPES = /* @__PURE__ */ new Set([
  "basic",
  "attachments",
  "amplenote-images",
  "amplenote-videos",
  "audio"
]);
var hasAnyItems = (counts) => Object.values(counts).some((group) => group.length > 0);
var dedupeAttachments = (items) => dedupeMediaItems(
  items,
  (item) => item?.uuid ? `uuid:${item.uuid}` : `name:${item?.name || ""}`
);
var dedupeImages = (items) => dedupeMediaItems(items, (item) => `src:${item?.src || ""}`);
function formatCacheNote() {
  const cached = loadMediaCache();
  const when = formatDateTime(cached?.refreshedAt) || cached?.refreshedAt || "unknown";
  return `> **Data source:** Cached media index refreshed at ${when}.

`;
}
async function runReport(app) {
  let result;
  try {
    result = await app.prompt(
      REPORT_PROMPT_CONFIG.title,
      REPORT_PROMPT_CONFIG.options
    );
  } catch (err) {
    console.error("[Media Manager] Report prompt failed:", err);
    await app.alert(`Failed to open Report prompt: ${err?.message || err}`);
    return;
  }
  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }
  const [tagNamesOr, tagNamesAnd, objectType] = result;
  if (!objectType) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  if (!VALID_OBJECT_TYPES.has(objectType)) {
    await app.alert(`Invalid object type selected: ${objectType}`);
    return;
  }
  setPluginStatus(app, "Generating Media Manager report\u2026");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes = cachedNotes || await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
    const reportParts = [];
    const cacheNote = cachedNotes ? formatCacheNote() : "";
    if (objectType === "basic") {
      reportParts.push(buildBasicReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);
      for (const note of notes) {
        try {
          let markdown = "";
          let attachmentsAPI = [];
          let imagesAPI = [];
          if (cachedNotes) {
            attachmentsAPI = dedupeAttachments(note.attachments);
            imagesAPI = dedupeImages(note.images);
          } else {
            const results = await Promise.allSettled([
              getNoteContentByUUID(app, note.uuid),
              getNoteAttachmentsByUUID(app, note.uuid),
              getNoteImagesByUUID(app, note.uuid)
            ]);
            if (results.every((r) => r.status === "rejected")) {
              console.warn(
                `Error processing note ${note.uuid}. Skipping.`,
                results.map((r) => r.reason)
              );
              continue;
            }
            markdown = results[0].status === "fulfilled" ? String(results[0].value ?? "") : "";
            attachmentsAPI = dedupeAttachments(
              results[1].status === "fulfilled" ? results[1].value : []
            );
            imagesAPI = dedupeImages(
              results[2].status === "fulfilled" ? results[2].value : []
            );
          }
          const { ampleNoteImages, nonAmpleNoteImages } = splitImagesByHost(imagesAPI);
          const ampleNoteVideos = cachedNotes ? dedupeMediaItems(note.videos, (item) => item?.url || "") : extractVideos(markdown);
          const links = cachedNotes ? dedupeMediaItems(note.links, (item) => item?.url || "") : extractExternalLinks(markdown);
          if (attachmentsAPI.length > 0 || imagesAPI.length > 0 || ampleNoteVideos.length > 0 || links.length > 0) {
            reportParts.push(
              buildBasicReportRow(note, {
                attachments: attachmentsAPI.length,
                images: imagesAPI.length,
                ampleNoteImages: ampleNoteImages.length,
                nonAmpleNoteImages: nonAmpleNoteImages.length,
                videos: ampleNoteVideos.length,
                links: links.length
              })
            );
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
      reportParts.push(buildBasicReportFooter());
    }
    if (objectType === "attachments") {
      reportParts.push(buildAttachmentsReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);
      for (const note of notes) {
        try {
          const attachmentsAPI = cachedNotes ? dedupeAttachments(note.attachments) : dedupeAttachments(
            await getNoteAttachmentsByUUID(app, note.uuid)
          );
          const counts = countAttachmentsByExtension(attachmentsAPI);
          if (hasAnyItems(counts)) {
            reportParts.push(buildAttachmentsReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
      reportParts.push(buildAttachmentsReportFooter());
    }
    if (objectType === "amplenote-images") {
      reportParts.push(buildImagesReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);
      for (const note of notes) {
        try {
          const imagesAPI = cachedNotes ? dedupeImages(note.images) : dedupeImages(await getNoteImagesByUUID(app, note.uuid));
          const counts = countImagesByExtension(imagesAPI);
          if (hasAnyItems(counts)) {
            reportParts.push(buildImagesReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
      reportParts.push(buildImagesReportFooter());
    }
    if (objectType === "amplenote-videos") {
      reportParts.push(buildVideosReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);
      for (const note of notes) {
        try {
          const ampleNoteVideos = cachedNotes ? dedupeMediaItems(note.videos, (item) => item?.url || "") : extractVideos(await getNoteContentByUUID(app, note.uuid));
          const counts = countVideosByFormat(ampleNoteVideos);
          if (hasAnyItems(counts)) {
            reportParts.push(buildVideosReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
      reportParts.push(buildVideosReportFooter());
    }
    if (objectType === "audio") {
      reportParts.push(buildAudioReportHeader(tagNamesAnd, tagNamesOr));
      if (cacheNote) reportParts.push(cacheNote);
      for (const note of notes) {
        try {
          const attachmentsAPI = cachedNotes ? dedupeAttachments(note.attachments) : dedupeAttachments(
            await getNoteAttachmentsByUUID(app, note.uuid)
          );
          const counts = countAudioByFormat(attachmentsAPI);
          if (hasAnyItems(counts)) {
            reportParts.push(buildAudioReportRow(note, counts));
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
      reportParts.push(buildAudioReportFooter());
    }
    const markdownReport = reportParts.join("");
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    const newNoteName = `MD Media Manager: Report ${YYMMDD}_${HHMMSS}`;
    const noteUUID = await createReportNote(
      app,
      newNoteName,
      REPORT_TAG,
      markdownReport
    );
    const cacheSuffix = cachedNotes ? "; Data: Cached" : "; Data: Live scan";
    const auditReport = `
- **Media Manager Option:** Report!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}${cacheSuffix}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
    await navigateToNote(app, noteUUID);
  } catch (err) {
    console.error("[Media Manager] Report generation failed:", err);
    await app.alert(`Failed to generate report: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}

// anp-14-media-manager/lib/features/lists.js
var VALID_OBJECT_TYPES2 = /* @__PURE__ */ new Set([
  "all-attachments",
  "all-images",
  "all-videos",
  "all-audio",
  "all-links"
]);
var hasExt = (value, ext) => String(value || "").split(/[?#]/)[0].toLowerCase().endsWith(ext);
var dedupeAttachments2 = (items) => dedupeMediaItems(
  (Array.isArray(items) ? items : []).filter(
    (item) => item && String(item.uuid || "").trim()
  ),
  (item) => `uuid:${item.uuid}`
);
var dedupeImages2 = (items) => dedupeMediaItems(items, (item) => `src:${item?.src || ""}`);
var dedupeByUrl = (items) => dedupeMediaItems(items, (item) => `url:${item?.url || ""}`);
function formatCacheNote2() {
  const cached = loadMediaCache();
  const when = formatDateTime(cached?.refreshedAt) || cached?.refreshedAt || "unknown";
  return `> **Data source:** Cached media index refreshed at ${when}.

`;
}
async function runLists(app) {
  let result;
  try {
    result = await app.prompt(
      LIST_PROMPT_CONFIG.title,
      LIST_PROMPT_CONFIG.options
    );
  } catch (err) {
    console.error("[Media Manager] Lists prompt failed:", err);
    await app.alert(`Failed to open Lists prompt: ${err?.message || err}`);
    return;
  }
  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }
  const [tagNamesOr, tagNamesAnd, objectType] = result;
  const listFormat = "document";
  if (!objectType) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  if (!VALID_OBJECT_TYPES2.has(objectType)) {
    await app.alert(`Invalid object type selected: ${objectType}`);
    return;
  }
  setPluginStatus(app, "Generating Media Manager list\u2026");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes = cachedNotes || await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
    const reportParts = [
      buildListHeader(objectType, listFormat, tagNamesAnd, tagNamesOr)
    ];
    if (cachedNotes) reportParts.push(formatCacheNote2());
    if (objectType === "all-attachments") {
      for (const note of notes) {
        try {
          const attachmentsAPI = dedupeAttachments2(
            cachedNotes ? note.attachments : await getNoteAttachmentsByUUID(app, note.uuid)
          );
          if (attachmentsAPI.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));
            ATTACHMENT_FILE_TYPES.forEach(({ type, ext }) => {
              const filteredAttachments = attachmentsAPI.filter(
                (attachment) => hasExt(attachment?.name, ext)
              );
              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments.map((link) => {
                  const label = cleanDisplayText(link.name, {
                    decodeUrl: true,
                    stripInlineMarkdown: false
                  }) || link.name;
                  return `[${label}](${link.uuid})`;
                }).join("\n");
                reportParts.push(
                  `### File Type: ${type}

${clickableLinks}
`
                );
              }
            });
            reportParts.push(`
${HORIZONTAL_LINE}
`);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }
    if (objectType === "all-images") {
      for (const note of notes) {
        try {
          const imagesAPI = dedupeImages2(
            cachedNotes ? note.images : await getNoteImagesByUUID(app, note.uuid)
          );
          if (imagesAPI.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));
            IMAGE_FILE_TYPES.forEach(({ type, ext }) => {
              const filteredAttachments = imagesAPI.filter(
                (attachment) => hasExt(attachment?.src, ext)
              );
              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments.map((link) => {
                  const rawName = link.src.split(/[?#]/)[0].split("/").pop() || link.src;
                  const label = cleanDisplayText(rawName, {
                    decodeUrl: true,
                    stripInlineMarkdown: false
                  }) || rawName;
                  return `[${label}](${link.src})`;
                }).join("\n");
                reportParts.push(
                  `### File Type: ${type}

${clickableLinks}
`
                );
              }
            });
            const otherAttachments = imagesAPI.filter(
              (attachment) => !IMAGE_FILE_TYPES.some(
                ({ ext }) => hasExt(attachment?.src, ext)
              )
            );
            if (otherAttachments.length > 0) {
              const clickableLinks = otherAttachments.map((link) => {
                const rawName = link.src.split(/[?#]/)[0].split("/").pop() || link.src;
                const label = cleanDisplayText(rawName, {
                  decodeUrl: true,
                  stripInlineMarkdown: false
                }) || rawName;
                return `[${label}](${link.src})`;
              }).join("\n");
              reportParts.push(`### File Type: Other

${clickableLinks}
`);
            }
            reportParts.push(`
${HORIZONTAL_LINE}
`);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }
    if (objectType === "all-videos") {
      for (const note of notes) {
        try {
          const ampleNoteVideos = dedupeByUrl(
            cachedNotes ? note.videos : extractVideos(await getNoteContentByUUID(app, note.uuid))
          );
          if (ampleNoteVideos.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));
            VIDEO_FILE_TYPES.forEach(({ type, ext }) => {
              const filteredAttachments = ampleNoteVideos.filter(
                (attachment) => hasExt(attachment?.url, ext)
              );
              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments.map((link) => `[${link.name}](${link.url})`).join("\n");
                reportParts.push(
                  `### File Type: ${type}

${clickableLinks}
`
                );
              }
            });
            reportParts.push(`
${HORIZONTAL_LINE}
`);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }
    if (objectType === "all-audio") {
      for (const note of notes) {
        try {
          const attachmentsAPI = dedupeAttachments2(
            cachedNotes ? note.attachments : await getNoteAttachmentsByUUID(app, note.uuid)
          );
          const matchesAudioEntry = (att, { ext, requiresAudioMime }) => {
            if (!hasExt(att?.name, ext)) return false;
            if (!requiresAudioMime) return true;
            return String(att?.type || att?.mime || "").toLowerCase().startsWith("audio/");
          };
          const audioAttachments = attachmentsAPI.filter(
            (att) => AUDIO_FILE_TYPES.some((entry) => matchesAudioEntry(att, entry))
          );
          if (audioAttachments.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));
            AUDIO_FILE_TYPES.forEach((entry) => {
              const filteredAttachments = audioAttachments.filter(
                (att) => matchesAudioEntry(att, entry)
              );
              if (filteredAttachments.length > 0) {
                const clickableLinks = filteredAttachments.map((link) => {
                  const label = cleanDisplayText(link.name, {
                    decodeUrl: true,
                    stripInlineMarkdown: false
                  }) || link.name;
                  return `[${label}](${link.uuid})`;
                }).join("\n");
                reportParts.push(
                  `### File Type: ${entry.type}

${clickableLinks}
`
                );
              }
            });
            reportParts.push(HORIZONTAL_LINE);
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }
    if (objectType === "all-links") {
      for (const note of notes) {
        try {
          const links = dedupeByUrl(
            cachedNotes ? note.links : extractExternalLinks(
              await getNoteContentByUUID(app, note.uuid)
            )
          );
          if (links.length > 0) {
            reportParts.push(buildNoteSectionHeader(note));
            const clickableLinks = links.map((link) => {
              const label = cleanDisplayText(link.name, { stripInlineMarkdown: true }) || link.name;
              return `[${label}](${link.url})`;
            }).join("\n");
            reportParts.push(
              `### File Type: Links

${clickableLinks}

${HORIZONTAL_LINE}
`
            );
          }
        } catch (err) {
          console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
        }
      }
    }
    const markdownReport = reportParts.join("");
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    const newNoteName = `MD Media Manager: List ${YYMMDD}_${HHMMSS}`;
    const noteUUID = await createReportNote(
      app,
      newNoteName,
      REPORT_TAG,
      markdownReport
    );
    const cacheSuffix = cachedNotes ? "; Data: Cached" : "; Data: Live scan";
    const auditReport = `
- **Media Manager Option:** Lists!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}${cacheSuffix}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
    await navigateToNote(app, noteUUID);
  } catch (err) {
    console.error("[Media Manager] List generation failed:", err);
    await app.alert(`Failed to generate list: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}

// anp-14-media-manager/lib/ui/htmlExportTemplate.js
function buildHtmlExport(finalResults) {
  const normalizedData = finalResults.trim() ? convertBrackets(finalResults).replace(/<\//g, "<\\/") : "[]";
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Amplenote Media Manager</title>
	<style>
		:root {
			--bg: #f4f6f8;
			--text: #1f2937;
			--muted: #6b7280;
			--card-bg: #ffffff;
			--border: #d1d5db;
			--link: #2563eb;
			--link-hover: #1d4ed8;
			--btn-bg: #1f2937;
			--btn-text: #ffffff;
			--btn-hover: #374151;
		}

		body.dark-mode {
			--bg: #181818;
			--text: #f3f4f6;
			--muted: #9ca3af;
			--card-bg: #242424;
			--border: #3f3f46;
			--link: #60a5fa;
			--link-hover: #93c5fd;
			--btn-bg: #e5e7eb;
			--btn-text: #111827;
			--btn-hover: #ffffff;
		}

		body {
			font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
			margin: 0;
			padding: 24px;
			background-color: var(--bg);
			color: var(--text);
			line-height: 1.5;
			transition: background-color 0.25s ease, color 0.25s ease;
		}

		h1 {
			margin: 0 0 16px;
			font-size: 1.6rem;
		}

		button, select {
			font-family: inherit;
			font-size: 0.95rem;
			padding: 6px 12px;
			border-radius: 6px;
			border: 1px solid var(--border);
			margin: 0 12px 16px 4px;
		}

		button {
			background-color: var(--btn-bg);
			color: var(--btn-text);
			border-color: transparent;
			cursor: pointer;
			transition: background-color 0.2s ease, transform 0.15s ease;
		}

		button:hover {
			background-color: var(--btn-hover);
		}

		select {
			background-color: var(--card-bg);
			color: var(--text);
		}

		.note {
			margin-bottom: 16px;
			padding: 16px;
			border-radius: 8px;
			border: 1px solid var(--border);
			background-color: var(--card-bg);
			transition: background-color 0.25s ease, border-color 0.25s ease;
		}

		.note-header {
			margin-bottom: 8px;
		}

		.note-name {
			font-weight: 600;
			font-size: 1.15em;
		}

		.note-uuid, .note-tags {
			font-style: italic;
			font-size: 0.9em;
			color: var(--muted);
			margin-left: 10px;
		}

		.link {
			margin: 4px 0 4px 20px;
			cursor: pointer;
			color: var(--link);
			text-decoration: underline;
			transition: color 0.15s ease;
		}

		.link:hover {
			color: var(--link-hover);
		}
	</style>

</head>
<body>

  <h1>Amplenote Media Manager</h1>
  <button id="toggleDarkMode">Toggle Dark Mode</button>

  <!-- Filters -->
  <label for="linkTypeFilter">Filter by Link Type:</label>
  <select id="linkTypeFilter">
    <option value="">All</option>
  </select>

  <label for="linkFormatFilter">Filter by Link Format:</label>
  <select id="linkFormatFilter">
    <option value="">All</option>
  </select>

  <!-- Notes container -->
  <div id="notesContainer"></div>

  <script>
    // JSON data
	const data = ${normalizedData};

	// Populate filter dropdowns
	function populateFilters() {
	  const linkTypes = [...new Set(data.map(item => item.linkType))];
	  const linkFormats = [...new Set(data.map(item => item.linkFormat))];

      // Sort link formats alphabetically
      linkFormats.sort();

	  const linkTypeFilter = document.getElementById('linkTypeFilter');
	  const linkFormatFilter = document.getElementById('linkFormatFilter');

	  // Clear existing options before populating
	  linkTypeFilter.replaceChildren();
	  linkFormatFilter.replaceChildren();

	  // Add a default option for link types
	  linkTypeFilter.appendChild(new Option('All Link Types', ''));

	  // Add link types to the filter
	  linkTypes.forEach(type => {
		const option = document.createElement('option');
		option.value = type;
		option.textContent = type;
		linkTypeFilter.appendChild(option);
	  });

	  // Add "All" option for link formats
	  linkFormatFilter.appendChild(new Option('All Link Formats', ''));

	  // Add link formats to the filter, but only those with 5 or fewer characters
	  linkFormats.forEach(format => {
		if (format && format.length <= 5) { // Check if format is not null/undefined and the length is <= 5
		  const option = document.createElement('option');
		  option.value = format;
		  option.textContent = format;
		  linkFormatFilter.appendChild(option);
		}
	  });
	}

	// Display notes based on filters
	function displayNotes() {
	  const container = document.getElementById('notesContainer');
	  container.replaceChildren(); // Clear previous notes

	  const selectedLinkType = document.getElementById('linkTypeFilter').value;
	  const selectedLinkFormat = document.getElementById('linkFormatFilter').value;

	  // Filter data based on selected linkType and linkFormat
	  const filteredData = data.filter(item => {
		return (!selectedLinkType || item.linkType === selectedLinkType) &&
			   (!selectedLinkFormat || item.linkFormat === selectedLinkFormat);
	  });

	  // Group notes by noteUUID
		const notesMap = {};
		filteredData.forEach(item => {
		if (!notesMap[item.noteUUID]) {
		  notesMap[item.noteUUID] = {
			noteName: item.noteName,
			noteUUID: item.noteUUID,
			noteTags: Array.isArray(item.noteTags) ? item.noteTags : [],
			links: []
		  };
		}
		notesMap[item.noteUUID].links.push({
		  linkName: item.linkName,
		  linkURL: item.linkURL,
		  linkFormat: item.linkFormat
		});
	  });

	  // Display notes
	  Object.values(notesMap).forEach(note => {
		const noteDiv = document.createElement('div');
		noteDiv.className = 'note';

		const noteHeader = document.createElement('div');
		noteHeader.className = 'note-header';

		const noteName = document.createElement('span');
		noteName.className = 'note-name';
		noteName.textContent = note.noteName;

		const noteUUID = document.createElement('span');
		noteUUID.className = 'note-uuid';
		noteUUID.textContent = \`(UUID: \${note.noteUUID})\`;

		const noteTags = document.createElement('span');
		noteTags.className = 'note-tags';
		const noteTagsList = Array.isArray(note.noteTags) ? note.noteTags : [];
		noteTags.textContent = \`Tags: \${noteTagsList.join(', ')}\`;

		noteHeader.appendChild(noteName);
		noteHeader.appendChild(noteUUID);
		noteHeader.appendChild(noteTags);

		noteDiv.appendChild(noteHeader);

		// Display links under the note
		note.links.forEach(link => {
		  const linkDiv = document.createElement('div');
		  linkDiv.className = 'link';
		  linkDiv.textContent = \`\${link.linkName} (\${link.linkFormat})\`;

		  // Make the link clickable (restrict to http/https protocols)
		  linkDiv.addEventListener('click', () => {
			try {
			  const parsed = new URL(link.linkURL);
			  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
				window.open(parsed.href, '_blank', 'noopener,noreferrer');
			  }
			} catch {
			  // Ignore malformed or unsupported URLs
			}
		  });

		  noteDiv.appendChild(linkDiv);
		});

		container.appendChild(noteDiv);
	  });
	}

	// Function to toggle dark mode
	function toggleDarkMode() {
		const body = document.body;
		const notes = document.querySelectorAll('.note');
		const links = document.querySelectorAll('.link');

		body.classList.toggle('dark-mode');

		notes.forEach(note => {
			note.classList.toggle('dark-mode');
		});

		links.forEach(link => {
			link.classList.toggle('dark-mode');
		});
	}

	// Event listener for the toggle button
	document.getElementById('toggleDarkMode').addEventListener('click', toggleDarkMode);

	// Initialize the page
	populateFilters();
	displayNotes();

	// Add event listeners to filters
	document.getElementById('linkTypeFilter').addEventListener('change', displayNotes);
	document.getElementById('linkFormatFilter').addEventListener('change', displayNotes);

  </script>

</body>
</html>
`;
}

// anp-14-media-manager/lib/features/download.js
var DOWNLOAD_FILENAME_MAP = {
  download_md: "Media_Manager_MD.md",
  download_csv: "Media_Manager_CSV.csv",
  download_txt: "Media_Manager_TXT.txt",
  download_json: "Media_Manager_JSON.json",
  download_html: "Media_Manager_HTML.html"
};
var VALID_OBJECT_TYPES3 = /* @__PURE__ */ new Set([
  "all-attachments",
  "all-images",
  "all-videos",
  "all-audio",
  "all-links",
  "everything"
]);
async function runDownload(app) {
  let result;
  try {
    result = await app.prompt(
      DOWNLOAD_PROMPT_CONFIG.title,
      DOWNLOAD_PROMPT_CONFIG.options
    );
  } catch (err) {
    console.error("[Media Manager] Download prompt failed:", err);
    await app.alert(`Failed to open Download prompt: ${err?.message || err}`);
    return;
  }
  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }
  const [tagNamesOr, tagNamesAnd, objectType, dwFormat] = result;
  if (!objectType || !dwFormat) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  if (!VALID_OBJECT_TYPES3.has(objectType)) {
    await app.alert(`Invalid object type selected: ${objectType}`);
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(DOWNLOAD_FILENAME_MAP, dwFormat)) {
    await app.alert(`Invalid download format selected: ${dwFormat}`);
    return;
  }
  setPluginStatus(app, "Preparing Media Manager export\u2026");
  try {
    const cachedNotes = groupCachedMediaByNote(tagNamesOr, tagNamesAnd);
    const notes = cachedNotes || await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
    const header = getDownloadHeader(dwFormat);
    const outputParts = header ? [header] : [];
    const needsAttachments = objectType === "all-attachments" || objectType === "everything";
    const needsAudio = objectType === "all-audio";
    const needsAttachmentApi = needsAttachments || needsAudio;
    const needsImages = objectType === "all-images" || objectType === "everything";
    const needsVideos = objectType === "all-videos" || objectType === "everything";
    const needsLinks = objectType === "all-links" || objectType === "everything";
    const needsMarkdown = needsVideos || needsLinks;
    let totalItems = 0;
    for (const note of notes) {
      try {
        const noteUUID = note.uuid;
        let markdown = "";
        let attachmentsAPI = [];
        let imagesAPI = [];
        if (cachedNotes) {
          attachmentsAPI = needsAttachmentApi ? note.attachments || [] : [];
          imagesAPI = needsImages ? note.images || [] : [];
        } else {
          const requestedMask = [
            needsMarkdown,
            needsAttachmentApi,
            needsImages
          ];
          const results = await Promise.allSettled([
            needsMarkdown ? getNoteContentByUUID(app, noteUUID) : null,
            needsAttachmentApi ? getNoteAttachmentsByUUID(app, noteUUID) : null,
            needsImages ? getNoteImagesByUUID(app, noteUUID) : null
          ]);
          const requestedResults = results.filter((_, idx) => requestedMask[idx]);
          const allRejected = requestedResults.length > 0 && requestedResults.every((r) => r.status === "rejected");
          if (allRejected) {
            console.warn(
              `Error processing note ${note.uuid}. Skipping.`,
              requestedResults.map((r) => r.reason)
            );
            continue;
          }
          markdown = results[0].status === "fulfilled" && typeof results[0].value === "string" ? results[0].value : "";
          attachmentsAPI = results[1].status === "fulfilled" && Array.isArray(results[1].value) ? results[1].value : [];
          imagesAPI = results[2].status === "fulfilled" && Array.isArray(results[2].value) ? results[2].value : [];
        }
        let items = [];
        if (needsAttachments) {
          items = items.concat(mapAttachmentItems(attachmentsAPI));
        } else if (needsAudio) {
          items = items.concat(
            mapAttachmentItems(attachmentsAPI.filter(isAudioAttachment))
          );
        }
        if (needsImages) {
          items = items.concat(mapImageItems(imagesAPI));
        }
        if (needsVideos) {
          items = items.concat(
            cachedNotes ? dedupeMediaItems(
              (note.videos || []).map((v) => ({
                ...v,
                type: "Video"
              })),
              (item) => item.url || ""
            ) : mapVideoItems(markdown)
          );
        }
        if (needsLinks) {
          items = items.concat(
            cachedNotes ? dedupeMediaItems(
              (note.links || []).map((l) => ({
                ...l,
                format: formatFromUrl(l.url),
                type: "Link"
              })),
              (item) => item.url || ""
            ) : extractDownloadLinks(markdown)
          );
        }
        const formatted = formatDownloadEntries(
          items,
          note,
          dwFormat,
          objectType
        );
        if (formatted) {
          outputParts.push(formatted);
          totalItems += items.length;
        }
      } catch (err) {
        console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
      }
    }
    const outputContent = outputParts.join("");
    const timestamp = getCurrentDateTime();
    const { YYMMDD, HHMMSS } = timestamp;
    const filename = DOWNLOAD_FILENAME_MAP[dwFormat];
    if (totalItems === 0) {
      await app.alert("No matching media items were found to export.");
    } else if (filename && outputContent.length > 0) {
      const fileBody = dwFormat === "download_html" ? buildHtmlExport(outputContent) : outputContent;
      await downloadTextFile(fileBody, filename, timestamp, app);
    }
    const cached = cachedNotes ? loadMediaCache() : null;
    const cacheInfo = cachedNotes ? `; Data: Cached (refreshed ${formatDateTime(cached?.refreshedAt) || cached?.refreshedAt || "unknown"})` : "; Data: Live scan";
    const auditReport = `
- **Media Manager Option:** Download!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; Download Format: ${dwFormat}; Items: ${totalItems}${cacheInfo}; **At:** ${YYMMDD}_${HHMMSS}.

`;
    await logAuditEntry(app, auditReport);
  } catch (err) {
    console.error("[Media Manager] Download export failed:", err);
    await app.alert(`Failed to export media: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}

// anp-14-media-manager/lib/features/linkDownload.js
async function runLinkDownload(app, link) {
  const href = link?.href;
  let outcome = "Invalid UUID";
  if (href && UUID_REGEX.test(href)) {
    try {
      const attachmentURL = await getAttachmentURLByUUID(app, href);
      const urlName = (() => {
        try {
          return new URL(attachmentURL).pathname.split("/").pop() || "";
        } catch {
          return "";
        }
      })();
      const filename = cleanDisplayText(link?.description || link?.text || urlName || href, {
        decodeUrl: true,
        stripInlineMarkdown: false
      }) || href;
      const saved = await saveRemoteUrlViaHost(app, attachmentURL, filename);
      if (saved.ok) {
        outcome = "Downloaded";
        await app.alert(`Your file has been downloaded: ${saved.filename}`);
      } else if (typeof app?.saveFile !== "function") {
        outcome = "Anchor fallback";
        triggerAttachmentDownload(attachmentURL);
        await app.alert("Your file has been downloaded.");
      } else {
        outcome = `Failed: ${saved.reason}`;
        await app.alert(`Unable to download this attachment: ${saved.reason}`);
      }
    } catch (err) {
      outcome = "Error";
      console.error(`Failed to download attachment ${href}:`, err);
      await app.alert("Unable to download this attachment.");
    }
  } else {
    await app.alert("Link doesn't have any valid UUID attachments pattern");
  }
  const { YYMMDD, HHMMSS } = getCurrentDateTime();
  const auditReport = `
- **Media Manager Option:** File Download!. Link Details: \`attachment://${href ?? ""}\`, **Status:** ${outcome}, **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
}

// anp-14-media-manager/lib/ui/mediaViewerBuilder.js
function escapeJsonForScript(raw) {
  return String(raw).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function buildMediaViewerHtml(jsonOrItems, options = {}) {
  const {
    refreshedAt = "",
    isEmbed = false,
    title = "Amplenote Media Manager",
    loadMode = "",
    noteCount = 0,
    failedCount = 0,
    scanError = "",
    scoped = false,
    scope = {},
    cacheDegraded = false
  } = options;
  const rawJson = typeof jsonOrItems === "string" ? jsonOrItems : JSON.stringify(Array.isArray(jsonOrItems) ? jsonOrItems : []);
  const safeJson = escapeJsonForScript(rawJson);
  const safeThemes = escapeJsonForScript(JSON.stringify(THEMES));
  const safeConfig = escapeJsonForScript(
    JSON.stringify({
      refreshedAt,
      isEmbed,
      loadMode,
      noteCount: Number.isFinite(noteCount) ? noteCount : 0,
      failedCount: Number.isFinite(failedCount) ? failedCount : 0,
      scanError: String(scanError || ""),
      scoped: Boolean(scoped),
      scope: {
        noteUuid: String(scope?.noteUuid || ""),
        tagNamesOr: String(scope?.tagNamesOr || ""),
        tagNamesAnd: String(scope?.tagNamesAnd || "")
      },
      cacheDegraded: Boolean(cacheDegraded),
      themeKey: CACHE_KEYS.THEME,
      prefsKey: CACHE_KEYS.PREFS,
      corsProxyUrl: CORS_PROXY_URL,
      corsProxyHosts: [...CORS_PROXY_HOSTS]
    })
  );
  const safeTitle = escapeHtml(title);
  const scriptClose = "</script>";
  return `<!DOCTYPE html>
<html lang="en" data-theme="midnight">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeTitle}</title>
<style>
:root, [data-theme="midnight"] {
  --bg-primary: #0b0f19; --bg-secondary: #131b2e; --bg-card: #182238;
  --bg-elevated: #1e2a45; --border: #26334f; --text-primary: #f1f5f9;
  --text-muted: #94a3b8; --accent: #38bdf8; --accent-contrast: #0b0f19;
  --danger: #f87171; --ok: #10b981;
  --type-att: #a78bfa; --type-img: #38bdf8; --type-vid: #f472b6; --type-aud: #34d399; --type-lnk: #fbbf24;
  --shadow: rgba(0, 0, 0, 0.45);
}
[data-theme="light"] {
  --bg-primary: #f8fafc; --bg-secondary: #ffffff; --bg-card: #ffffff;
  --bg-elevated: #f1f5f9; --border: #e2e8f0; --text-primary: #0f172a;
  --text-muted: #64748b; --accent: #2563eb; --accent-contrast: #ffffff;
  --danger: #dc2626; --ok: #059669;
  --type-att: #7c3aed; --type-img: #0284c7; --type-vid: #db2777; --type-aud: #059669; --type-lnk: #d97706;
  --shadow: rgba(15, 23, 42, 0.12);
}
[data-theme="sepia"] {
  --bg-primary: #fbf7ee; --bg-secondary: #f4ede0; --bg-card: #fffdf8;
  --bg-elevated: #eae1d0; --border: #dfd3bd; --text-primary: #3b2f21;
  --text-muted: #78634c; --accent: #b45309; --accent-contrast: #ffffff;
  --danger: #b91c1c; --ok: #15803d;
  --type-att: #6d28d9; --type-img: #0369a1; --type-vid: #be185d; --type-aud: #047857; --type-lnk: #b45309;
  --shadow: rgba(59, 47, 33, 0.14);
}
[data-theme="matcha"] {
  --bg-primary: #f6f8f5; --bg-secondary: #edf2eb; --bg-card: #ffffff;
  --bg-elevated: #dce6d8; --border: #cdd9c8; --text-primary: #1f2e1d;
  --text-muted: #5a6d56; --accent: #15803d; --accent-contrast: #ffffff;
  --danger: #b91c1c; --ok: #15803d;
  --type-att: #6d28d9; --type-img: #0284c7; --type-vid: #be185d; --type-aud: #059669; --type-lnk: #ca8a04;
  --shadow: rgba(31, 46, 29, 0.12);
}
[data-theme="nord-light"] {
  --bg-primary: #f4f6f9; --bg-secondary: #e9edf2; --bg-card: #ffffff;
  --bg-elevated: #dce3eb; --border: #cfd8e3; --text-primary: #2e3440;
  --text-muted: #616e88; --accent: #0284c7; --accent-contrast: #ffffff;
  --danger: #bf616a; --ok: #2e7d32;
  --type-att: #5e81ac; --type-img: #0284c7; --type-vid: #b48ead; --type-aud: #a3be8c; --type-lnk: #d08770;
  --shadow: rgba(46, 52, 64, 0.12);
}
[data-theme="nord"] {
  --bg-primary: #242933; --bg-secondary: #2e3440; --bg-card: #3b4252;
  --bg-elevated: #434c5e; --border: #4c566a; --text-primary: #eceff4;
  --text-muted: #a8b4c9; --accent: #88c0d0; --accent-contrast: #242933;
  --danger: #bf616a; --ok: #a3be8c;
  --type-att: #b48ead; --type-img: #88c0d0; --type-vid: #d08770; --type-aud: #a3be8c; --type-lnk: #ebcb8b;
  --shadow: rgba(0, 0, 0, 0.38);
}
[data-theme="dracula"] {
  --bg-primary: #1e1f29; --bg-secondary: #282a36; --bg-card: #343746;
  --bg-elevated: #44475a; --border: #4d5168; --text-primary: #f8f8f2;
  --text-muted: #9aa2c4; --accent: #bd93f9; --accent-contrast: #1e1f29;
  --danger: #ff5555; --ok: #50fa7b;
  --type-att: #bd93f9; --type-img: #8be9fd; --type-vid: #ff79c6; --type-aud: #50fa7b; --type-lnk: #f1fa8c;
  --shadow: rgba(0, 0, 0, 0.45);
}
[data-theme="emerald"] {
  --bg-primary: #061e16; --bg-secondary: #0b2e23; --bg-card: #124334;
  --bg-elevated: #185542; --border: #206953; --text-primary: #ecfdf5;
  --text-muted: #86efac; --accent: #34d399; --accent-contrast: #061e16;
  --danger: #f87171; --ok: #34d399;
  --type-att: #a78bfa; --type-img: #38bdf8; --type-vid: #f472b6; --type-aud: #34d399; --type-lnk: #fbbf24;
  --shadow: rgba(0, 0, 0, 0.45);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --accent-soft: color-mix(in srgb, var(--accent) 18%, transparent); }
.theme-switching, .theme-switching *, .theme-switching *::before, .theme-switching *::after {
  transition: none !important;
  animation: none !important;
}

html, body {
  height: 100%; width: 100%; overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg-primary); color: var(--text-primary); font-size: 13px;
  -webkit-font-smoothing: antialiased;
}

.tag-tree, .pills-wrap, .viewer-scroll, .info-card, .modal-card {
  scrollbar-width: thin; scrollbar-color: var(--accent) var(--bg-primary);
}
.tag-tree, .pills-wrap { contain: layout style; }

.app { display: flex; flex-direction: column; height: 100vh; width: 100%; overflow: hidden; }

.toolbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
  padding: 8px 12px; background: var(--bg-secondary);
  border-bottom: 1px solid var(--border); flex-shrink: 0; z-index: 20;
}
.brand { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 14px; margin-right: 4px; white-space: nowrap; }
.meta-pill {
  font-size: 11px; color: var(--text-muted); padding: 2px 8px;
  border-radius: 999px; background: var(--bg-elevated); white-space: nowrap;
  font-variant-numeric: tabular-nums; border: 1px solid var(--border);
}
.spacer { flex: 1; min-width: 8px; }
.toolbar-sep { width: 1px; height: 18px; background: var(--border); flex-shrink: 0; margin: 0 2px; opacity: 0.85; }

.btn {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 5px 9px; border-radius: 6px; border: 1px solid var(--border);
  background: var(--bg-card); color: var(--text-primary);
  font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.btn:hover { border-color: var(--accent); background: var(--bg-elevated); }
.btn.active { background: var(--accent); color: var(--accent-contrast); border-color: var(--accent); }
.btn.active .pill-dot { box-shadow: 0 0 0 1.5px var(--accent-contrast); }
.btn:disabled { opacity: 0.48; cursor: not-allowed; pointer-events: none; }
.btn svg { width: 13px; height: 13px; display: block; flex-shrink: 0; }
.btn-group { display: inline-flex; border-radius: 6px; overflow: hidden; border: 1px solid var(--border); }
.btn-group .btn { border: none; border-radius: 0; border-right: 1px solid var(--border); }
.btn-group .btn:last-child { border-right: none; }
.btn-sm { padding: 3px 7px; font-size: 11px; }

.search-input {
  padding: 5px 9px; border-radius: 6px; border: 1px solid var(--border);
  background: var(--bg-primary); color: var(--text-primary); font-size: 12px;
}
.search-input:focus { outline: none; border-color: var(--accent); }
.search-bar {
  display: none; align-items: center; gap: 6px;
  padding: 6px 12px; background: var(--bg-secondary);
  border-bottom: 1px solid var(--border); flex-shrink: 0;
}
.search-bar.open { display: flex; }
.search-bar .search-input { flex: 1; min-width: 0; }

.workspace { display: flex; flex: 1; min-height: 0; overflow: hidden; position: relative; }

.sidebar {
  width: 240px; min-width: 200px; max-width: 280px;
  background: var(--bg-secondary); border-right: 1px solid var(--border);
  display: flex; flex-direction: column; overflow: hidden; flex-shrink: 0;
}
.sidebar.hidden { display: none; }
.sidebar-header {
  padding: 8px 10px; border-bottom: 1px solid var(--border);
  display: flex; flex-direction: column; gap: 6px; flex-shrink: 0;
}
.sidebar-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.sidebar-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); }
.tag-tree { flex: 1; overflow-y: auto; padding: 6px; }

.tree-row {
  display: flex; align-items: center; gap: 4px;
  padding: 5px 7px; border-radius: 7px; cursor: pointer;
  user-select: none; color: var(--text-primary);
}
.tree-row:hover { background: var(--bg-elevated); }
.tree-row.selected { background: var(--accent); color: var(--accent-contrast); font-weight: 600; }
.tree-row.selected .count { background: rgba(255,255,255,0.22); color: inherit; opacity: 1; }
.tree-row .caret { width: 14px; text-align: center; font-size: 10px; opacity: 0.75; flex-shrink: 0; }
.tree-row .label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tree-row .count { font-size: 10px; opacity: 0.78; padding: 1px 6px; border-radius: 999px; background: rgba(128,128,128,0.18); flex-shrink: 0; }

.main-pane {
  flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden;
}

.viewer-top {
  display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(260px, 1fr);
  gap: 12px; padding: 12px; border-bottom: 1px solid var(--border);
  background: var(--bg-primary); max-height: 54%; min-height: 220px; overflow: hidden;
}
.viewer-stage {
  background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 12px; overflow: hidden; position: relative; min-height: 180px;
}
.viewer-stage img, .viewer-stage video {
  max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 8px;
  box-shadow: 0 8px 28px var(--shadow);
}
.viewer-pdf-frame {
  width: 100%; height: 100%; min-height: 200px; border: 1px solid var(--border);
  border-radius: 8px; background: #ffffff;
}
.viewer-audio {
  width: min(100%, 480px);
}
.viewer-audio-wrap {
  width: 100%; max-width: 520px;
}
.audio-player {
  width: 100%; display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; border-radius: 999px;
  background: var(--bg-elevated); border: 1px solid var(--border);
  box-shadow: 0 6px 20px var(--shadow); color: var(--text-primary);
}
.audio-btn {
  width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--border);
  background: var(--bg-secondary); color: var(--text-primary);
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer; flex-shrink: 0; padding: 0;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
}
.audio-btn:hover { background: var(--bg-primary); border-color: var(--type-aud); color: var(--type-aud); }
.audio-btn:active { transform: scale(0.95); }
.audio-btn.is-primary {
  background: var(--type-aud); border-color: var(--type-aud); color: #0b1020;
}
.audio-btn.is-primary:hover { filter: brightness(1.08); color: #0b1020; }
.audio-btn svg { width: 14px; height: 14px; display: block; }
.audio-time {
  font-size: 11px; color: var(--text-muted); font-variant-numeric: tabular-nums;
  white-space: nowrap; flex-shrink: 0; min-width: 72px; text-align: center;
}
.audio-seek {
  flex: 1 1 auto; min-width: 80px; height: 6px; margin: 0;
  appearance: none; -webkit-appearance: none; border-radius: 999px; cursor: pointer;
  background: linear-gradient(
    to right,
    var(--type-aud) 0%,
    var(--type-aud) var(--pct, 0%),
    var(--border) var(--pct, 0%),
    var(--border) 100%
  );
  outline: none;
}
.audio-seek::-webkit-slider-thumb {
  appearance: none; -webkit-appearance: none;
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--type-aud); border: 2px solid var(--bg-elevated);
  box-shadow: 0 1px 4px var(--shadow); cursor: pointer;
}
.audio-seek::-moz-range-thumb {
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--type-aud); border: 2px solid var(--bg-elevated);
  box-shadow: 0 1px 4px var(--shadow); cursor: pointer;
}
.audio-seek:focus-visible, .audio-btn:focus-visible {
  outline: 2px solid var(--type-aud); outline-offset: 2px;
}
.viewer-text-preview {
  width: 100%; height: 100%; overflow: auto; margin: 0; padding: 12px;
  border-radius: 8px; background: var(--bg-primary); color: var(--text-primary);
  border: 1px solid var(--border); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; word-break: normal;
  text-align: left;
}
.viewer-placeholder {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 10px; text-align: center; max-width: 440px; padding: 16px;
}
.viewer-placeholder-icon {
  width: 56px; height: 56px; border-radius: 14px;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--bg-elevated); border: 1px solid var(--border);
  font-size: 24px;
}
.viewer-placeholder-title { font-size: 15px; font-weight: 700; overflow-wrap: break-word; word-break: normal; text-wrap: balance; }
.viewer-placeholder-sub { font-size: 12px; color: var(--text-muted); overflow-wrap: anywhere; word-break: normal; line-height: 1.45; text-wrap: balance; }
.viewer-placeholder-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 4px; }

.info-card {
  background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px;
  padding: 12px 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 9px;
}
.info-card-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  border-bottom: 1px solid var(--border); padding-bottom: 8px;
}
.info-card-title { font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.info-grid { display: flex; flex-direction: column; gap: 7px; font-size: 12px; }
.info-field { display: flex; flex-direction: column; gap: 2px; }
.info-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); }
.info-value { overflow-wrap: break-word; word-break: normal; color: var(--text-primary); }
.info-url { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: var(--accent); overflow-wrap: anywhere; word-break: normal; line-height: 1.4; }
.info-tags { display: flex; flex-wrap: wrap; gap: 4px; }
.info-tag { padding: 2px 7px; border-radius: 999px; background: var(--bg-elevated); border: 1px solid var(--border); font-size: 11px; }
.info-actions { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 6px; border-top: 1px solid var(--border); margin-top: auto; }

.type-badge {
  display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 999px;
  font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em;
  color: #0b0f19; flex-shrink: 0;
}
.type-badge.t-attachment { background: var(--type-att); }
.type-badge.t-image { background: var(--type-img); }
.type-badge.t-video { background: var(--type-vid); }
.type-badge.t-audio { background: var(--type-aud); }
.type-badge.t-link { background: var(--type-lnk); }

.pills-section {
  flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden;
  padding: 10px 12px; gap: 8px;
}
.pills-header {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-shrink: 0;
}
.pills-header-right {
  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;
}
.yt-filter-btn {
  padding: 2px 8px; font-size: 11px; border-radius: 999px; gap: 5px;
  min-height: 22px; line-height: 1.2;
}
.yt-dot {
  width: 7px; height: 7px; border-radius: 50%; background: #ff0033; flex-shrink: 0;
}
.yt-filter-btn.active {
  border-color: #ff0033; background: rgba(255, 0, 51, 0.14); color: var(--text-primary);
}
.viewer-yt-wrap {
  width: 100%; max-width: 680px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px;
}
.viewer-yt-frame {
  width: 100%; aspect-ratio: 16 / 9; max-height: 100%;
  border: 1px solid var(--border); border-radius: 10px;
  background: #000000; box-shadow: 0 8px 28px var(--shadow);
}
.viewer-yt-sub {
  font-size: 11px; color: var(--text-muted); max-width: 100%;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.pills-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); }
.pills-wrap {
  flex: 1; overflow-y: auto; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 8px;
  padding-bottom: 12px;
}
.media-pill {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 7px 5px 9px; border-radius: 999px;
  background: var(--bg-card); border: 1px solid var(--border);
  max-width: 100%; cursor: pointer;
  content-visibility: auto; contain-intrinsic-size: auto 36px; contain: layout style;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.media-pill:hover { border-color: var(--accent); background: var(--bg-elevated); }
.media-pill.selected {
  border-color: var(--accent); background: var(--accent-soft);
  box-shadow: 0 0 0 1px var(--accent);
}
.pill-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.pill-dot.t-attachment { background: var(--type-att); }
.pill-dot.t-image { background: var(--type-img); }
.pill-dot.t-video { background: var(--type-vid); }
.pill-dot.t-audio { background: var(--type-aud); }
.pill-dot.t-link { background: var(--type-lnk); }
.pill-name {
  font-size: 12px; font-weight: 500; max-width: 220px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.pill-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; border-radius: 999px;
  border: 1px solid var(--border); background: var(--bg-secondary);
  color: var(--text-primary); cursor: pointer; flex-shrink: 0;
  transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.pill-btn:hover { background: var(--accent); color: var(--accent-contrast); border-color: var(--accent); }
.pill-btn svg { width: 12px; height: 12px; display: block; }

.empty-state {
  padding: 36px 20px; margin: 16px auto; max-width: 420px; text-align: center;
  color: var(--text-muted); display: flex; flex-direction: column; gap: 10px; align-items: center;
  background: var(--bg-secondary); border: 1px dashed var(--border); border-radius: 14px;
}

.dropdown { position: relative; display: inline-block; }
.dropdown-menu {
  display: none; position: absolute; right: 0; top: calc(100% + 4px);
  min-width: 190px; background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 8px; box-shadow: 0 8px 24px var(--shadow); padding: 6px; z-index: 50;
}
.dropdown.open .dropdown-menu { display: flex; flex-direction: column; gap: 2px; }
.dropdown-item {
  background: none; border: none; color: var(--text-primary); text-align: left;
  padding: 7px 10px; border-radius: 5px; font-size: 12px; cursor: pointer;
}
.dropdown-item:hover { background: var(--bg-elevated); color: var(--accent); }

.modal-backdrop {
  display: none; position: fixed; inset: 0; z-index: 120;
  background: rgba(5, 8, 15, 0.72); backdrop-filter: blur(3px);
  align-items: center; justify-content: center; padding: 16px;
}
.modal-backdrop.open { display: flex; }
.modal-card {
  width: 100%; max-width: 560px; max-height: 86vh; overflow-y: auto;
  background: var(--bg-secondary); color: var(--text-primary);
  border: 1px solid var(--border); border-radius: 14px;
  box-shadow: 0 20px 50px var(--shadow); padding: 18px 20px;
  display: flex; flex-direction: column; gap: 14px;
}
.modal-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--border); padding-bottom: 10px; }
.modal-title { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.modal-section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 8px; }
.shortcut-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 6px 14px; }
.shortcut-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; padding: 3px 0; }
kbd {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px; padding: 2px 6px; border-radius: 4px;
  background: var(--bg-elevated); border: 1px solid var(--border);
  color: var(--text-primary); white-space: nowrap;
}
.feature-list { display: flex; flex-direction: column; gap: 10px; font-size: 12px; color: var(--text-muted); line-height: 1.55; }
.feature-list > div { padding-bottom: 9px; border-bottom: 1px solid var(--border); }
.feature-list > div:last-child { padding-bottom: 0; border-bottom: none; }
.feature-list strong { color: var(--text-primary); }

.status-modal-card { max-width: 440px; gap: 12px; }
.status-icon-wrap {
  width: 28px; height: 28px; border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center;
  flex-shrink: 0; background: var(--accent-soft); color: var(--accent);
}
.status-icon-wrap.is-done { background: rgba(52, 211, 153, 0.16); color: var(--ok); }
.status-icon-wrap.is-error { background: rgba(248, 113, 113, 0.16); color: var(--danger); }
.status-spinner {
  width: 15px; height: 15px; border-radius: 50%;
  border: 2px solid currentColor; border-top-color: transparent;
  animation: statusSpin 0.85s linear infinite; display: block;
}
@keyframes statusSpin { to { transform: rotate(360deg); } }
.status-message { margin: 0; font-size: 13px; line-height: 1.55; color: var(--text-muted); }
.status-meta {
  font-size: 11px; color: var(--text-primary);
  background: var(--bg-elevated); border: 1px solid var(--border);
  border-radius: 8px; padding: 8px 11px;
  white-space: pre-line; line-height: 1.6;
}
.status-actions { display: flex; justify-content: flex-end; gap: 8px; padding-top: 4px; }

.footer {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px;
  padding: 5px 12px; background: var(--bg-secondary); border-top: 1px solid var(--border);
  font-size: 11px; color: var(--text-muted); flex-shrink: 0;
}
.footer-group { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.footer .meta-pill { font-size: 10px; padding: 1px 7px; }

.toast {
  position: fixed; bottom: 38px; right: 14px; z-index: 200;
  background: var(--bg-elevated); color: var(--text-primary);
  border: 1px solid var(--accent); border-radius: 8px; padding: 8px 12px;
  font-size: 12px; box-shadow: 0 6px 20px var(--shadow); display: none;
}
.toast.show { display: block; }

.sidebar-backdrop {
  display: none; position: absolute; inset: 0; z-index: 25;
  background: rgba(5, 8, 15, 0.5);
}
.sidebar-backdrop.visible { display: block; }

@media (max-width: 820px) {
  .viewer-top { grid-template-columns: 1fr; max-height: 60%; overflow-y: auto; }
  .viewer-stage { min-height: 160px; }
}
@media (max-width: 760px) {
  .toolbar-sep { display: none; }
  .sidebar { position: absolute; top: 0; bottom: 0; left: 0; z-index: 30; box-shadow: 4px 0 20px var(--shadow); }
}
</style>
</head>
<body>
<div class="app" id="app">
  <header class="toolbar">
    <span class="brand">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--accent);"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M8 2v4M16 2v4M3 10h18"></path></svg>
      <span>Media Manager</span>
    </span>
    <button class="btn" id="btn-sidebar" title="Toggle Tag Tree">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg>
      <span>Tags</span>
    </button>
    <button class="btn" id="btn-search" title="Search media (Shortcut: /)" aria-label="Toggle search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
    </button>
    <span class="toolbar-sep" aria-hidden="true"></span>
    <div class="btn-group" role="group" aria-label="Media type filter">
      <button class="btn active" data-type="all">All</button>
      <button class="btn" data-type="Attachment"><span class="pill-dot t-attachment" aria-hidden="true"></span><span>Attachments</span></button>
      <button class="btn" data-type="Image"><span class="pill-dot t-image" aria-hidden="true"></span><span>Images</span></button>
      <button class="btn" data-type="Video"><span class="pill-dot t-video" aria-hidden="true"></span><span>Videos</span></button>
      <button class="btn" data-type="Audio"><span class="pill-dot t-audio" aria-hidden="true"></span><span>Audio</span></button>
      <button class="btn" data-type="Link"><span class="pill-dot t-link" aria-hidden="true"></span><span>Links</span></button>
    </div>
    <span class="spacer"></span>
    <button class="btn" id="btn-refresh" style="display:none;" title="Rescan notes and refresh cache">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"></path><path d="M21 3v5h-5"></path></svg>
      <span>Refresh</span>
    </button>
    <button class="btn" id="btn-clear-cache" style="display:none;" title="Clear cached media index">Clear Cache</button>
    <button class="btn" id="btn-save-note" style="display:none;" title="Save filtered media list as an Amplenote note">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M12 18v-6"></path><path d="M9 15h6"></path></svg>
      <span>Save as Note</span>
    </button>
    <div class="dropdown" id="export-dropdown">
      <button class="btn" id="btn-export" title="Export filtered media">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M5 21h14"></path></svg>
        <span>Export</span>
      </button>
      <div class="dropdown-menu">
        <button class="dropdown-item" data-export="html">HTML Viewer (.html)</button>
        <button class="dropdown-item" data-export="json">JSON (.json)</button>
        <button class="dropdown-item" data-export="csv">CSV (.csv)</button>
        <button class="dropdown-item" data-export="md">Markdown (.md)</button>
        <button class="dropdown-item" data-export="txt">Plain Text (.txt)</button>
      </div>
    </div>
    <button class="btn" id="btn-theme" title="Cycle theme (Shortcut: T)">\u{1F30C} Midnight Slate</button>
    <button class="btn" id="btn-help" title="About &amp; Shortcuts (Shortcut: ?)" aria-label="About and shortcuts">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg>
    </button>
  </header>

  <div class="search-bar" id="search-bar">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" style="opacity:0.7;"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
    <input class="search-input" id="search-input" type="search" placeholder="Search file names, note titles, tags, formats, URLs\u2026 (Esc to close)" aria-label="Search media">
    <button class="btn" id="btn-search-close" title="Clear or close search (Esc)">\u2715</button>
  </div>

  <div class="workspace">
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-row">
          <span class="sidebar-title">Tag Tree</span>
          <div class="btn-group" role="group" aria-label="Tag filter mode">
            <button class="btn active" id="btn-tag-free" style="padding:2px 6px;font-size:10px;" title="Single select">FREE</button>
            <button class="btn" id="btn-tag-or" style="padding:2px 6px;font-size:10px;" title="Match any selected tag">OR</button>
            <button class="btn" id="btn-tag-and" style="padding:2px 6px;font-size:10px;" title="Match all selected tags">AND</button>
          </div>
        </div>
        <div class="sidebar-row">
          <input class="search-input" id="tag-search" type="search" placeholder="Filter tags..." style="width:100%;">
          <button class="btn" id="btn-clear-tags" title="Clear selected tags" style="padding:4px 6px;">\u2715</button>
        </div>
      </div>
      <div class="tag-tree" id="tag-tree" role="tree" aria-label="Tag filter tree"></div>
    </aside>

    <main class="main-pane">
      <section class="viewer-top" id="viewer-top">
        <div class="viewer-stage" id="viewer-stage">
          <div class="viewer-placeholder">
            <div class="viewer-placeholder-icon">\u{1F4C1}</div>
            <div class="viewer-placeholder-title">Select a media pill below to preview</div>
            <div class="viewer-placeholder-sub">Supports Attachments, Images, Videos, and Links</div>
          </div>
        </div>
        <aside class="info-card" id="info-card">
          <div class="info-card-head">
            <span class="info-card-title" id="info-title">File Info</span>
            <span class="type-badge t-image" id="info-type-badge" style="display:none;"></span>
          </div>
          <div class="info-grid" id="info-grid">
            <div style="color:var(--text-muted);font-size:12px;">Pick any media pill to inspect its note, tags, format, URL, and timestamps.</div>
          </div>
          <div class="info-actions" id="info-actions" style="display:none;"></div>
        </aside>
      </section>

      <section class="pills-section">
        <div class="pills-header">
          <span class="pills-title" id="pills-heading">Media Files</span>
          <div class="pills-header-right">
            <button class="btn yt-filter-btn" id="btn-yt-filter" type="button" aria-pressed="false" title="Show only YouTube links">
              <span class="yt-dot" aria-hidden="true"></span>
              <span>YouTube</span>
            </button>
            <span class="meta-pill" id="pills-count">0 items</span>
          </div>
        </div>
        <div class="pills-wrap" id="pills-wrap"></div>
        <div class="empty-state" id="empty-state" style="display:none;">
          <div>No media files match the current filters.</div>
          <button class="btn" id="btn-reset-filters">Reset Filters</button>
        </div>
      </section>
    </main>
  </div>

  <footer class="footer">
    <div class="footer-group">
      <span id="status-text" role="status" aria-live="polite">Ready</span>
      <span class="meta-pill" id="count-pill">0 items</span>
    </div>
    <div class="footer-group">
      <span class="meta-pill" id="refresh-pill" style="display:none;"></span>
      <span>Amplenote Media Manager</span>
    </div>
  </footer>
</div>

<div class="modal-backdrop" id="help-modal" role="dialog" aria-modal="true" aria-label="About and Shortcuts">
  <div class="modal-card">
    <div class="modal-head">
      <span class="modal-title">Media Manager \u2014 Guide &amp; Shortcuts</span>
      <button class="btn" id="btn-help-close" title="Close (Esc)">\u2715</button>
    </div>
    <div>
      <div class="modal-section-title">Keyboard Shortcuts</div>
      <div class="shortcut-grid">
        <div class="shortcut-row"><span>Open / focus search</span><span><kbd>/</kbd> or <kbd>Ctrl+F</kbd></span></div>
        <div class="shortcut-row"><span>Clear / close search or modal</span><kbd>Esc</kbd></div>
        <div class="shortcut-row"><span>Cycle 8 themes</span><kbd>T</kbd></div>
        <div class="shortcut-row"><span>Previous / next media pill</span><span><kbd>\u2190</kbd> <kbd>\u2192</kbd></span></div>
        <div class="shortcut-row"><span>Open help &amp; info</span><span><kbd>?</kbd> or <kbd>h</kbd></span></div>
      </div>
    </div>
    <div>
      <div class="modal-section-title">Controls &amp; Features</div>
      <div class="feature-list">
        <div><strong>Main Viewer &amp; Info Card:</strong> Click any media pill below to preview it in the main viewer stage (Images render inline, Videos play with controls, Attachments &amp; Links show quick action cards). Every available detail (note name, tags, format, URL, host, dimensions, timestamps) appears in the info card.</div>
        <div><strong>Media Pills:</strong> Attachments, Images, and Videos show a <strong>Download</strong> button (Amplenote's sandboxed embed blocks opening popups). External <strong>Links</strong> show a <strong>Copy</strong> button to copy the URL. Use <strong>Copy URL</strong> or <strong>Open Note</strong> in the info card.</div>
        <div><strong>All Legacy Media Types:</strong> Supports <strong>Attachments</strong>, <strong>Images</strong>, <strong>Videos</strong> (mp4/mov/mpg/webm on Amplenote), and external <strong>Links</strong>.</div>
        <div><strong>Tag Tree Sidebar:</strong> Collapsible hierarchical <code>/</code> nested tags with <strong>FREE</strong>, <strong>OR</strong>, and <strong>AND</strong> modes, live counts, and tag search.</div>
        <div><strong>Cache &amp; Refresh:</strong> Stores <strong>links and metadata only</strong> in browser <code>localStorage</code> (does not duplicate media files). Click <strong>Refresh</strong> to rescan notes; last-refreshed time appears in the footer. <strong>Clear Cache</strong> clears the stored index.</div>
        <div><strong>Code-Safe Scanning:</strong> Ignores video and link patterns inside fenced code blocks (<code>&#96;&#96;&#96;</code> / <code>~~~</code>) and inline backtick code spans.</div>
        <div><strong>Single Audit Setting:</strong> Only <code>Media_Manager_Audit_UUID [Do not Edit!]</code> is stored in Amplenote plugin settings.</div>
      </div>
    </div>
  </div>
</div>

<div class="modal-backdrop" id="status-modal" role="dialog" aria-modal="true" aria-labelledby="status-modal-title" style="z-index:140;">
  <div class="modal-card status-modal-card">
    <div class="modal-head">
      <span class="modal-title" id="status-modal-title">
        <span class="status-icon-wrap" id="status-icon-wrap" aria-hidden="true"><span class="status-spinner"></span></span>
        <span id="status-title-text">Loading Media\u2026</span>
      </span>
      <button class="btn" id="btn-status-x" title="Close (Esc)" disabled>\u2715</button>
    </div>
    <p class="status-message" id="status-message-text">Scanning your Amplenote notes for attachments, images, videos, and links\u2026</p>
    <div class="status-meta" id="status-meta" style="display:none;"></div>
    <div class="status-actions">
      <button class="btn" id="btn-status-close" disabled>Please wait\u2026</button>
    </div>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
const rawItems = ${safeJson};
const THEMES = ${safeThemes};
const CONFIG = ${safeConfig};
let normalizeSeenKeys = new Map();

const state = {
  items: normalizeItems(rawItems),
  filtered: [],
  selectedKey: "",
  selectedTags: new Set(),
  tagMode: "FREE",
  tagSearch: "",
  search: "",
  mediaType: "all",
  onlyYouTube: false,
  sidebarOpen: window.innerWidth > 760,
  expandedNodes: new Set(),
  tagTreeRoot: null,
  untaggedCount: 0,
  themeIdx: Math.max(0, THEMES.findIndex((t) => t.id === "midnight")),
};

function hasHostBridge() {
  return CONFIG.isEmbed && typeof window.callAmplenotePlugin === "function";
}

function callHost(action, payload) {
  if (!hasHostBridge()) {
    return Promise.reject(new Error("Amplenote embed bridge unavailable"));
  }
  return window.callAmplenotePlugin(action, payload);
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/&#(\\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : _;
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

function cleanDisplayText(value, decodeUrl, stripInlineMarkdown) {
  let text = String(value ?? "");
  if (decodeUrl) text = safeDecodeURIComponent(text);
  // Strip Amplenote HTML-comment annotations (cycleColor, backgroundCycleColor, collapsed, uuid, cell colwidth, etc.)
  text = text.replace(/<!--[\\s\\S]*?-->/g, "");
  // Strip inline HTML formatting tags emitted by Amplenote (e.g. <mark style="...">Link</mark>, <span>, <b>, <i>, <br>)
  text = text.replace(/<br\\s*\\/?>/gi, " ");
  text = text.replace(/<\\/?(?:mark|span|b|strong|i|em|u|s|del|strike|code|font|sub|sup|small|big|a)(?:\\s[^>]*)?>/gi, "");
  text = decodeHtmlEntities(text);
  if (stripInlineMarkdown) {
    // Strip Amplenote highlights (==text== and ^text^)
    text = text.replace(/==([^=]+?)==/g, "$1");
    text = text.replace(/\\^([^\\^]+?)\\^/g, "$1");
    // Strip inline bold, strikethrough, code, italic (without breaking snake_case words)
    text = text.replace(/\\*\\*([^*]+?)\\*\\*/g, "$1");
    text = text.replace(/__([^_]+?)__/g, "$1");
    text = text.replace(/~~([^~]+?)~~/g, "$1");
    text = text.replace(/~([^~]+?)~/g, "$1");
    text = text.replace(/\`([^\`]+?)\`/g, "$1");
    text = text.replace(/(^|[\\s(\\[{"'])\\*([^*\\s](?:[^*]*[^*\\s])?)\\*(?=$|[\\s)\\]}"'.,!?;:])/g, "$1$2");
    text = text.replace(/(^|[\\s(\\[{"'])_([^_\\s](?:[^_]*[^_\\s])?)_(?=$|[\\s)\\]}"'.,!?;:])/g, "$1$2");
  }
  // Unescape common markdown backslash-escaped punctuation (e.g. \\[, \\_, \\*, \\^)
  text = text.replace(/\\\\([\\\\\`*_{}[\\]()#+\\-.!|&~^=])/g, "$1");
  // Normalize whitespace/newlines inside inline display labels
  text = text.replace(/\\s+/g, " ").trim();
  return text;
}

function formatTimestampValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

function normalizeItems(list) {
  normalizeSeenKeys = new Map();
  return Array.isArray(list) ? list.map(normalizeItem) : [];
}

function normalizeItem(raw) {
  const tagsList = Array.isArray(raw.tagsList)
    ? raw.tagsList.filter(Boolean).map((t) => cleanDisplayText(t, false, false))
    : String(raw.tags || "").split(",").map((t) => cleanDisplayText(t, false, false)).filter(Boolean);
  const url = String(raw.url || raw.src || raw.href || "");
  const rawName = String(raw.name || raw.alt || url || "Untitled");
  const type = String(raw.type || "Link");
  const isFile = type === "Image" || type === "Video" || type === "Attachment";
  const name = cleanDisplayText(rawName, isFile, type === "Link" || type === "Video") || rawName;
  const format = String(raw.format || "").toLowerCase();
  const rawNoteName = String(raw.noteName || "Untitled Note");
  const noteName = cleanDisplayText(rawNoteName, false, true) || rawNoteName;
  const noteUuid = String(raw.noteUuid || raw.noteUUID || "");
  const host = String(raw.host || "");
  const baseKey = noteUuid + "|" + type + "|" + url;
  const seenCount = normalizeSeenKeys.get(baseKey) || 0;
  normalizeSeenKeys.set(baseKey, seenCount + 1);
  const item = {
    key: seenCount === 0 ? baseKey : baseKey + "#" + seenCount,
    name,
    url,
    uuid: String(raw.uuid || ""),
    type,
    format,
    mime: String(raw.mime || ""),
    host,
    isAmplenote: Boolean(raw.isAmplenote),
    noteName,
    noteUuid,
    noteUrl: String(raw.noteUrl || (noteUuid ? "https://www.amplenote.com/notes/" + noteUuid : "")),
    tagsList,
    created: formatTimestampValue(raw.created),
    updated: formatTimestampValue(raw.updated),
  };
  Object.defineProperty(item, "_hay", {
    value: (name + " " + rawName + " " + noteName + " " + tagsList.join(" ") + " " + format + " " + type + " " + url + " " + host).toLowerCase(),
  });
  return item;
}

function sanitizeHref(url) {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
  } catch {}
  return "";
}

function safeStorageGet(key) {
  try { return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null; } catch { return null; }
}
function safeStorageSet(key, val) {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(key, val);
  } catch (err) {
    console.warn("[Media Viewer] Failed to persist preference:", key, err);
  }
}

function syncSidebarBackdrop() {
  const backdrop = document.getElementById("sidebar-backdrop");
  if (backdrop) {
    backdrop.classList.toggle("visible", state.sidebarOpen && window.innerWidth <= 760);
  }
}

function savePrefs() {
  safeStorageSet(CONFIG.prefsKey, JSON.stringify({
    sidebarOpen: state.sidebarOpen,
    tagMode: state.tagMode,
  }));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function debounce(fn, delayMs) {
  let timer = null;
  return (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, delayMs);
  };
}

function applyTheme(idx) {
  state.themeIdx = ((idx % THEMES.length) + THEMES.length) % THEMES.length;
  const theme = THEMES[state.themeIdx];
  const root = document.documentElement;
  if (applyTheme._raf) cancelAnimationFrame(applyTheme._raf);
  root.classList.add("theme-switching");
  root.setAttribute("data-theme", theme.id);
  document.getElementById("btn-theme").textContent = theme.icon + " " + theme.name;
  // Flush styles once while transitions are disabled so all CSS variables snap in 1 frame
  void root.offsetWidth;
  applyTheme._raf = requestAnimationFrame(() => {
    root.classList.remove("theme-switching");
    applyTheme._raf = null;
  });
  safeStorageSet(CONFIG.themeKey, theme.id);
}

function formatRefreshedTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString();
}

function updateRefreshPill(iso, loadMode) {
  const pill = document.getElementById("refresh-pill");
  if (!iso) {
    pill.style.display = "none";
    return;
  }
  const prefix = loadMode === "cache" ? "Cached: " : "Refreshed: ";
  pill.textContent = prefix + formatRefreshedTime(iso);
  pill.style.display = "inline-flex";
}

function showStatusModal(mode, title, message, metaText) {
  const modal = document.getElementById("status-modal");
  const iconWrap = document.getElementById("status-icon-wrap");
  const titleEl = document.getElementById("status-title-text");
  const msgEl = document.getElementById("status-message-text");
  const metaEl = document.getElementById("status-meta");
  const closeBtn = document.getElementById("btn-status-close");
  const xBtn = document.getElementById("btn-status-x");

  titleEl.textContent = title;
  msgEl.textContent = message;
  iconWrap.className = "status-icon-wrap";
  iconWrap.replaceChildren();

  if (mode === "busy") {
    const sp = document.createElement("span");
    sp.className = "status-spinner";
    iconWrap.appendChild(sp);
    closeBtn.disabled = true;
    xBtn.disabled = true;
    closeBtn.textContent = "Please wait\u2026";
  } else if (mode === "done") {
    iconWrap.classList.add("is-done");
    iconWrap.textContent = "\u2713";
    closeBtn.disabled = false;
    xBtn.disabled = false;
    closeBtn.textContent = "Got it";
  } else {
    iconWrap.classList.add("is-error");
    iconWrap.textContent = "!";
    closeBtn.disabled = false;
    xBtn.disabled = false;
    closeBtn.textContent = "Close";
  }

  if (metaText) {
    metaEl.textContent = metaText;
    metaEl.style.display = "block";
  } else {
    metaEl.textContent = "";
    metaEl.style.display = "none";
  }
  modal.classList.add("open");
}

function hideStatusModal() {
  if (hideStatusModal._timer) {
    clearInterval(hideStatusModal._timer);
    hideStatusModal._timer = null;
  }
  document.getElementById("status-modal").classList.remove("open");
}

function svgIcon(pathD) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.1");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  for (const d of pathD) {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  }
  return svg;
}

const OPEN_ICON_PATHS = ["M15 3h6v6", "M10 14 21 3", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"];
const DL_ICON_PATHS = ["M12 3v12", "m7 10 5 5 5-5", "M5 21h14"];
const COPY_ICON_PATHS = ["M9 9h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z", "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"];

const AUDIO_ITEM_EXTS = new Set(["aac", "mid", "m4a", "mp3", "mpeg", "ogg", "wav", "flac"]);

function isAudioItem(item) {
  if (!item || item.type !== "Attachment") return false;
  const f = String(item.format || "").toLowerCase();
  const m = String(item.mime || "").toLowerCase().trim();
  if (AUDIO_ITEM_EXTS.has(f)) return true;
  if (m.startsWith("audio/")) return true;
  return false;
}

function parseYouTubeStartSeconds(raw) {
  if (!raw) return 0;
  const s = String(raw).trim().toLowerCase();
  if (/^\\d+$/.test(s)) return Number(s);
  const match = s.match(/^(?:(\\d+)h)?(?:(\\d+)m)?(?:(\\d+)s)?$/);
  if (!match || (!match[1] && !match[2] && !match[3])) return 0;
  return (Number(match[1] || 0) * 3600) + (Number(match[2] || 0) * 60) + Number(match[3] || 0);
}

function parseYouTubeEmbed(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  const host = parsed.hostname.toLowerCase().replace(/^www\\./, "");
  let id = "";
  if (host === "youtu.be") {
    id = (parsed.pathname.split("/").filter(Boolean)[0] || "").trim();
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") {
      id = (parsed.searchParams.get("v") || "").trim();
    } else if (
      (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") &&
      parts[1]
    ) {
      id = parts[1].trim();
    }
  } else {
    return null;
  }
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
  const start = parseYouTubeStartSeconds(
    parsed.searchParams.get("t") || parsed.searchParams.get("start")
  );
  const embedUrl =
    "https://www.youtube-nocookie.com/embed/" +
    id +
    (start > 0 ? "?start=" + start : "");
  return { id, embedUrl, start };
}

function itemMatchesMediaType(item, activeType) {
  if (state.onlyYouTube && (!item || item.type !== "Link" || !parseYouTubeEmbed(item.url))) {
    return false;
  }
  if (activeType === "all") return true;
  if (activeType === "Audio") return isAudioItem(item);
  if (activeType === "Attachment") return item.type === "Attachment" && !isAudioItem(item);
  return item.type === activeType;
}

function typeClass(type, item) {
  if (isAudioItem(item)) return "t-audio";
  const t = String(type || "").toLowerCase();
  if (t === "attachment") return "t-attachment";
  if (t === "image") return "t-image";
  if (t === "video") return "t-video";
  if (t === "audio") return "t-audio";
  return "t-link";
}

function typeEmoji(type, item) {
  if (isAudioItem(item)) return "\u{1F3B5}";
  const t = String(type || "").toLowerCase();
  if (t === "attachment") return "\u{1F4CE}";
  if (t === "image") return "\u{1F5BC}\uFE0F";
  if (t === "video") return "\u{1F3AC}";
  if (t === "audio") return "\u{1F3B5}";
  return "\u{1F517}";
}

async function resolveItemUrl(item) {
  if (item.type === "Attachment" && item.uuid && hasHostBridge()) {
    try {
      const res = await callHost("getAttachmentUrl", item.uuid);
      if (res && res.url) return sanitizeHref(res.url);
    } catch (err) {
      showToast("Failed to resolve attachment URL: " + (err && err.message || err));
      return "";
    }
  }
  return sanitizeHref(item.url);
}

function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / (1024 * 1024)).toFixed(1) + " MB";
}

async function downloadMediaItem(item) {
  if (!item) return;
  if (item.type === "Link") {
    copyText(item.url, "URL");
    return;
  }

  const label = item.name || "file";
  if (hasHostBridge()) {
    showToast("Downloading " + label + "\u2026");
    try {
      const res = await callHost("downloadMedia", {
        type: item.type,
        uuid: item.uuid || "",
        url: item.url || "",
        name: label,
      });
      if (res && res.ok) {
        const sizeText = res.size ? " (" + formatBytes(res.size) + ")" : "";
        showToast("Saved " + (res.filename || label) + sizeText);
        return;
      }
      showToast("Download failed: " + (res && res.reason ? res.reason : "Unknown error"));
      return;
    } catch (err) {
      showToast("Download failed: " + ((err && err.message) || err));
      return;
    }
  }

  const resolved = await resolveItemUrl(item);
  if (!resolved) {
    showToast(item.type === "Attachment" ? "Download attachments from inside Amplenote embed." : "Cannot download this URL.");
    return;
  }
  try {
    if (item.type === "Image" || item.type === "Video") {
      const resp = await fetch(resolved);
      if (resp.ok) {
        const blob = await resp.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = item.name || "media";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
        showToast("Downloaded " + label);
        return;
      }
    }
  } catch (err) {
    console.warn("[Media Viewer] Direct fetch download failed; falling back to anchor:", err);
  }
  const a = document.createElement("a");
  a.href = resolved;
  a.download = item.name || "";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast("Triggered download for " + label);
}

async function openNote(item) {
  if (!item || !item.noteUuid) return;
  if (hasHostBridge()) {
    try {
      await callHost("openNote", item.noteUuid);
      return;
    } catch (err) {
      console.warn("[Media Viewer] openNote RPC failed; falling back to noteUrl:", err);
    }
  }
  const noteHref = sanitizeHref(item.noteUrl);
  if (noteHref) {
    window.open(noteHref, "_blank", "noopener,noreferrer");
  } else {
    showToast("Cannot open note URL.");
  }
}

function copyText(text, label) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("Copied " + label)).catch(() => showToast("Copy failed"));
  } else {
    showToast("Clipboard unavailable");
  }
}

function buildTagTree(items) {
  const activeType = state.mediaType;
  const matchesType = (item) => itemMatchesMediaType(item, activeType);
  const root = { name: "", fullPath: "", count: 0, children: new Map() };
  let untagged = 0;
  for (const item of items) {
    const inType = matchesType(item);
    if (inType) root.count += 1;
    if (!item.tagsList.length) {
      if (inType) untagged += 1;
      continue;
    }
    const seenPaths = new Set();
    for (const tag of item.tagsList) {
      const parts = tag.split("/").filter(Boolean);
      let node = root;
      let path = "";
      for (const part of parts) {
        path = path ? path + "/" + part : part;
        if (!node.children.has(part)) {
          node.children.set(part, { name: part, fullPath: path, count: 0, children: new Map() });
        }
        node = node.children.get(part);
        if (inType && !seenPaths.has(path)) {
          node.count += 1;
          seenPaths.add(path);
        }
      }
    }
  }
  state.tagTreeRoot = root;
  state.untaggedCount = untagged;
}

function renderTagTree() {
  const container = document.getElementById("tag-tree");
  container.replaceChildren();
  const q = state.tagSearch.trim().toLowerCase();

  const makeRow = (label, count, path, depth, hasChildren, isExpanded) => {
    const row = document.createElement("div");
    row.className = "tree-row";
    if (path === "__ALL__" && state.selectedTags.size === 0) row.classList.add("selected");
    else if (state.selectedTags.has(path)) row.classList.add("selected");
    row.style.paddingLeft = (7 + depth * 14) + "px";

    const caret = document.createElement("span");
    caret.className = "caret";
    caret.textContent = hasChildren ? (isExpanded ? "\u25BE" : "\u25B8") : "";
    if (hasChildren) {
      caret.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.expandedNodes.has(path)) state.expandedNodes.delete(path);
        else state.expandedNodes.add(path);
        renderTagTree();
      });
    }

    const lbl = document.createElement("span");
    lbl.className = "label";
    lbl.textContent = label;
    lbl.title = path === "__ALL__" ? "All notes" : path;

    const cnt = document.createElement("span");
    cnt.className = "count";
    cnt.textContent = String(count);

    row.appendChild(caret);
    row.appendChild(lbl);
    row.appendChild(cnt);
    row.addEventListener("click", () => selectTag(path));
    return row;
  };

  if (!q) {
    const totalCount = state.tagTreeRoot ? state.tagTreeRoot.count : state.items.length;
    container.appendChild(makeRow("All Media", totalCount, "__ALL__", 0, false, false));
    if (state.untaggedCount > 0) {
      container.appendChild(makeRow("(Untagged)", state.untaggedCount, "__UNTAGGED__", 0, false, false));
    }
  }

  const renderNode = (node, depth) => {
    const children = [...node.children.values()]
      .filter((ch) => ch.count > 0)
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const child of children) {
      const matches = !q || child.fullPath.toLowerCase().includes(q);
      const hasChildren = [...child.children.values()].some((ch) => ch.count > 0);
      const isExpanded = q ? true : state.expandedNodes.has(child.fullPath);
      if (matches || (q && hasMatchingDescendant(child, q))) {
        container.appendChild(makeRow(child.name, child.count, child.fullPath, depth, hasChildren, isExpanded));
      }
      if (hasChildren && isExpanded) {
        renderNode(child, depth + 1);
      }
    }
  };

  const hasMatchingDescendant = (node, query) => {
    for (const ch of node.children.values()) {
      if (ch.count <= 0) continue;
      if (ch.fullPath.toLowerCase().includes(query) || hasMatchingDescendant(ch, query)) return true;
    }
    return false;
  };

  if (state.tagTreeRoot) renderNode(state.tagTreeRoot, 0);
}

function selectTag(path) {
  if (path === "__ALL__") {
    state.selectedTags.clear();
  } else if (state.tagMode === "FREE") {
    if (state.selectedTags.has(path) && state.selectedTags.size === 1) {
      state.selectedTags.clear();
    } else {
      state.selectedTags.clear();
      state.selectedTags.add(path);
    }
  } else {
    if (state.selectedTags.has(path)) state.selectedTags.delete(path);
    else state.selectedTags.add(path);
  }
  renderTagTree();
  applyFilters();
}

function itemMatchesTag(item, selectedTag) {
  if (selectedTag === "__UNTAGGED__") return item.tagsList.length === 0;
  return item.tagsList.some((t) => t === selectedTag || t.startsWith(selectedTag + "/"));
}

function applyFilters() {
  const q = state.search.trim().toLowerCase();
  const selTags = [...state.selectedTags];

  state.filtered = state.items.filter((item) => {
    if (!itemMatchesMediaType(item, state.mediaType)) return false;
    if (q && !item._hay.includes(q)) return false;
    if (selTags.length > 0) {
      if (state.tagMode === "AND") {
        if (!selTags.every((t) => itemMatchesTag(item, t))) return false;
      } else {
        if (!selTags.some((t) => itemMatchesTag(item, t))) return false;
      }
    }
    return true;
  });

  if (!state.filtered.some((it) => it.key === state.selectedKey)) {
    state.selectedKey = state.filtered.length ? state.filtered[0].key : "";
  }

  document.getElementById("count-pill").textContent = state.filtered.length + " / " + state.items.length + " items";
  document.getElementById("pills-count").textContent = state.filtered.length + " items";
  const filterLabel = state.mediaType === "all" ? "Showing all media types" : "Filter: " + state.mediaType;
  document.getElementById("status-text").textContent = state.onlyYouTube
    ? (state.mediaType === "all" ? "Filter: YouTube" : filterLabel + " \u2022 YouTube")
    : filterLabel;

  renderPills();
  renderViewerAndInfo();
}

const PILLS_BATCH_SIZE = 240;
let renderedPillCount = 0;
let activePillKey = "";
const pillElByKey = new Map();
const itemByKey = new Map();

function buildPillElement(item) {
  const pill = document.createElement("div");
  pill.className = "media-pill" + (item.key === state.selectedKey ? " selected" : "");
  pill.setAttribute("role", "button");
  pill.setAttribute("data-key", item.key);
  pill.tabIndex = 0;
  pill.title = item.name + " (" + item.type + " \u2014 " + item.noteName + ")";

  const dot = document.createElement("span");
  dot.className = "pill-dot " + typeClass(item.type, item);

  const name = document.createElement("span");
  name.className = "pill-name";
  name.textContent = item.name;

  pill.appendChild(dot);
  pill.appendChild(name);
  if (item.type === "Link") {
    const copyBtn = document.createElement("button");
    copyBtn.className = "pill-btn";
    copyBtn.setAttribute("data-action", "copy");
    copyBtn.title = "Copy URL for " + item.name;
    copyBtn.setAttribute("aria-label", "Copy URL for " + item.name);
    copyBtn.appendChild(svgIcon(COPY_ICON_PATHS));
    pill.appendChild(copyBtn);
  } else {
    const dlBtn = document.createElement("button");
    dlBtn.className = "pill-btn";
    dlBtn.setAttribute("data-action", "download");
    dlBtn.title = "Download " + item.name;
    dlBtn.setAttribute("aria-label", "Download " + item.name);
    dlBtn.appendChild(svgIcon(DL_ICON_PATHS));
    pill.appendChild(dlBtn);
  }
  return pill;
}

function updateLoadMoreButton(wrap) {
  const existing = document.getElementById("btn-load-more-pills");
  if (existing) existing.remove();
  const remaining = state.filtered.length - renderedPillCount;
  if (remaining <= 0) return;
  const moreBtn = document.createElement("button");
  moreBtn.id = "btn-load-more-pills";
  moreBtn.className = "btn btn-sm";
  moreBtn.textContent = "Load more (" + remaining + " remaining)";
  moreBtn.addEventListener("click", () => appendPillBatch(PILLS_BATCH_SIZE));
  wrap.appendChild(moreBtn);
}

function appendPillBatch(batchSize) {
  const wrap = document.getElementById("pills-wrap");
  if (renderedPillCount >= state.filtered.length) return;
  const existing = document.getElementById("btn-load-more-pills");
  if (existing) existing.remove();

  const end = Math.min(state.filtered.length, renderedPillCount + batchSize);
  const frag = document.createDocumentFragment();
  for (let i = renderedPillCount; i < end; i++) {
    const item = state.filtered[i];
    const pill = buildPillElement(item);
    pillElByKey.set(item.key, pill);
    frag.appendChild(pill);
  }
  renderedPillCount = end;
  wrap.appendChild(frag);
  updateLoadMoreButton(wrap);
}

function updateSelectedPill(nextKey, scrollIntoView) {
  if (activePillKey && activePillKey !== nextKey) {
    const prevEl = pillElByKey.get(activePillKey);
    if (prevEl) prevEl.classList.remove("selected");
  }
  activePillKey = nextKey;
  if (!nextKey) return;
  const el = pillElByKey.get(nextKey);
  if (el) {
    el.classList.add("selected");
    if (scrollIntoView && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
}

function renderPills() {
  const wrap = document.getElementById("pills-wrap");
  const empty = document.getElementById("empty-state");
  wrap.replaceChildren();
  pillElByKey.clear();
  itemByKey.clear();
  renderedPillCount = 0;
  activePillKey = state.selectedKey;

  if (state.filtered.length === 0) {
    empty.style.display = "flex";
    return;
  }
  empty.style.display = "none";

  for (const item of state.filtered) {
    itemByKey.set(item.key, item);
  }
  appendPillBatch(PILLS_BATCH_SIZE);
}

function addInfoField(grid, label, value, isUrl) {
  if (!value) return null;
  const field = document.createElement("div");
  field.className = "info-field";
  const lbl = document.createElement("span");
  lbl.className = "info-label";
  lbl.textContent = label;
  const val = document.createElement("span");
  val.className = isUrl ? "info-url" : "info-value";
  val.textContent = value;
  field.appendChild(lbl);
  field.appendChild(val);
  grid.appendChild(field);
  return val;
}

const PREVIEW_IMG_EXTS = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif"]);
const PREVIEW_VID_EXTS = new Set(["mp4", "webm", "mov", "mpg", "ogv"]);
const PREVIEW_AUDIO_EXTS = new Set(["mp3", "wav", "ogg", "m4a", "aac", "flac", "mpeg"]);
const PREVIEW_TEXT_EXTS = new Set(["txt", "md", "csv", "json", "log", "xml", "yaml", "yml"]);
const MAX_PREVIEW_BYTES = 15 * 1024 * 1024;
const MAX_TEXT_PREVIEW_BYTES = 512 * 1024;
let activePreviewBlobUrl = "";
let activePreviewToken = 0;
let activePreviewAbort = null;

function revokeActivePreview() {
  if (activePreviewAbort) {
    try { activePreviewAbort.abort(); } catch {}
    activePreviewAbort = null;
  }
  if (activePreviewBlobUrl) {
    try { URL.revokeObjectURL(activePreviewBlobUrl); } catch {}
    activePreviewBlobUrl = "";
  }
}

function getAttachmentPreviewKind(format, mime) {
  const f = String(format || "").toLowerCase();
  const m = String(mime || "").toLowerCase().trim();
  if (m.startsWith("audio/")) return "audio";
  if (PREVIEW_IMG_EXTS.has(f)) return "image";
  if (PREVIEW_VID_EXTS.has(f)) return "video";
  if (PREVIEW_AUDIO_EXTS.has(f)) return "audio";
  if (PREVIEW_TEXT_EXTS.has(f)) return "text";
  return "";
}

function getMimeForPreview(kind, format, itemMime) {
  const f = String(format || "").toLowerCase();
  const m = String(itemMime || "").toLowerCase().trim();
  if (kind === "text") return "text/plain;charset=utf-8";
  if (kind === "image") return f === "jpg" ? "image/jpeg" : "image/" + f;
  if (kind === "video") {
    if (f === "mov") return "video/quicktime";
    if (f === "mpg") return "video/mpeg";
    if (f === "ogv") return "video/ogg";
    return "video/" + f;
  }
  if (kind === "audio") {
    if (m.startsWith("audio/")) return m;
    if (f === "mp3" || f === "mpeg") return "audio/mpeg";
    if (f === "m4a" || f === "mp4") return "audio/mp4";
    return "audio/" + f;
  }
  return "";
}

function isTrustedProxyUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) {
      return false;
    }
    return Array.isArray(CONFIG.corsProxyHosts) &&
      CONFIG.corsProxyHosts.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function buildProxyFetchUrl(url) {
  try {
    const proxy = new URL(CONFIG.corsProxyUrl);
    proxy.searchParams.set("apiurl", url);
    return proxy.toString();
  } catch {
    return "";
  }
}

async function readResponseLimited(resp, maxBytes) {
  if (!resp.body || typeof resp.body.getReader !== "function") {
    const buf = await resp.arrayBuffer();
    if (buf.byteLength > maxBytes) return { tooLarge: true, bytes: buf.byteLength };
    return { buffer: buf, bytes: buf.byteLength };
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch {}
        return { tooLarge: true, bytes: total };
      }
      chunks.push(value);
    }
  } finally {
    try { reader.releaseLock(); } catch {}
  }
  return { blob: new Blob(chunks), bytes: total };
}

async function loadAttachmentPreview(item, stage, kind, dimsEl, token) {
  const label = item.name || "attachment";
  const loading = buildPlaceholderCard(item, "Loading " + kind.toUpperCase() + " preview\u2026");
  stage.replaceChildren(loading);

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  activePreviewAbort = controller;

  try {
    const signedUrl = await resolveItemUrl(item);
    if (token !== activePreviewToken) return;
    if (!signedUrl) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview unavailable outside Amplenote embed \u2014 click Download to save"));
      return;
    }
    if (!isTrustedProxyUrl(signedUrl)) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview unavailable for untrusted host \u2014 click Download to save"));
      return;
    }

    const fetchUrl = buildProxyFetchUrl(signedUrl);
    if (!fetchUrl) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview unavailable \u2014 click Download to save"));
      return;
    }

    const resp = await fetch(fetchUrl, controller ? { signal: controller.signal } : undefined);
    if (token !== activePreviewToken) return;
    if (!resp.ok) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview failed (HTTP " + resp.status + ") \u2014 click Download to save"));
      return;
    }

    const lenHeader = Number((resp.headers && typeof resp.headers.get === "function" && resp.headers.get("content-length")) || 0);
    const maxBytes = kind === "text" ? MAX_TEXT_PREVIEW_BYTES : MAX_PREVIEW_BYTES;
    if (lenHeader > maxBytes) {
      stage.replaceChildren(buildPlaceholderCard(item, "File too large for inline preview (" + formatBytes(lenHeader) + ") \u2014 click Download to save"));
      return;
    }

    if (kind === "text") {
      const read = await readResponseLimited(resp, MAX_TEXT_PREVIEW_BYTES);
      if (token !== activePreviewToken) return;
      if (read.tooLarge) {
        stage.replaceChildren(buildPlaceholderCard(item, "Text file too large for inline preview \u2014 click Download to save"));
        return;
      }
      const text = read.buffer
        ? new TextDecoder("utf-8").decode(read.buffer)
        : (read.blob ? await read.blob.text() : "");
      const pre = document.createElement("pre");
      pre.className = "viewer-text-preview";
      pre.textContent = text;
      stage.replaceChildren(pre);
      return;
    }

    const read = await readResponseLimited(resp, maxBytes);
    if (token !== activePreviewToken) return;
    if (read.tooLarge) {
      stage.replaceChildren(buildPlaceholderCard(item, "File too large for inline preview (" + formatBytes(read.bytes) + ") \u2014 click Download to save"));
      return;
    }
    const rawBlob = read.blob || new Blob([read.buffer]);
    if (rawBlob.size > maxBytes) {
      stage.replaceChildren(buildPlaceholderCard(item, "File too large for inline preview (" + formatBytes(rawBlob.size) + ") \u2014 click Download to save"));
      return;
    }

    const mime = getMimeForPreview(kind, item.format, item.mime) || rawBlob.type;
    const blob = mime && rawBlob.type !== mime ? new Blob([rawBlob], { type: mime }) : rawBlob;
    const blobUrl = URL.createObjectURL(blob);
    activePreviewBlobUrl = blobUrl;

    if (kind === "image") {
      const img = document.createElement("img");
      img.src = blobUrl;
      img.alt = label;
      img.addEventListener("load", () => {
        if (dimsEl && img.naturalWidth && img.naturalHeight) {
          dimsEl.textContent = img.naturalWidth + " \xD7 " + img.naturalHeight + " px";
        }
      });
      img.addEventListener("error", () => {
        stage.replaceChildren(buildPlaceholderCard(item, "Image preview unavailable \u2014 click Download to save"));
      });
      stage.replaceChildren(img);
    } else if (kind === "video") {
      const video = document.createElement("video");
      video.src = blobUrl;
      video.controls = true;
      video.preload = "metadata";
      video.addEventListener("error", () => {
        stage.replaceChildren(buildPlaceholderCard(item, "Video preview unavailable \u2014 click Download to save"));
      });
      stage.replaceChildren(video);
    } else if (kind === "audio") {
      const wrap = document.createElement("div");
      wrap.className = "viewer-placeholder viewer-audio-wrap";
      const icon = document.createElement("div");
      icon.className = "viewer-placeholder-icon";
      icon.textContent = "\u{1F3B5}";
      const title = document.createElement("div");
      title.className = "viewer-placeholder-title";
      title.textContent = label;

      const audio = document.createElement("audio");
      audio.preload = "metadata";
      audio.src = blobUrl;

      const formatTime = (sec) => {
        if (!Number.isFinite(sec) || sec < 0) return "0:00";
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return m + ":" + String(s).padStart(2, "0");
      };

      const makeIcon = (paths, filled) => {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", filled ? "currentColor" : "none");
        if (!filled) {
          svg.setAttribute("stroke", "currentColor");
          svg.setAttribute("stroke-width", "2.1");
          svg.setAttribute("stroke-linecap", "round");
          svg.setAttribute("stroke-linejoin", "round");
        }
        for (const d of paths) {
          const p = document.createElementNS(ns, "path");
          p.setAttribute("d", d);
          svg.appendChild(p);
        }
        return svg;
      };

      const PLAY_ICON = ["M6 4l14 8-14 8V4z"];
      const PAUSE_ICON = ["M6 4h4v16H6z", "M14 4h4v16h-4z"];
      const VOL_ON_ICON = ["M11 5L6 9H2v6h4l5 4V5z", "M15.5 8.5a5 5 0 0 1 0 7", "M19 5a9 9 0 0 1 0 14"];
      const VOL_OFF_ICON = ["M11 5L6 9H2v6h4l5 4V5z", "M22 9l-6 6", "M16 9l6 6"];

      const player = document.createElement("div");
      player.className = "audio-player";

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "audio-btn is-primary";
      playBtn.setAttribute("aria-label", "Play audio");
      playBtn.appendChild(makeIcon(PLAY_ICON, true));

      const timeEl = document.createElement("span");
      timeEl.className = "audio-time";
      timeEl.textContent = "0:00 / --:--";

      const seek = document.createElement("input");
      seek.type = "range";
      seek.className = "audio-seek";
      seek.min = "0";
      seek.max = "100";
      seek.step = "0.1";
      seek.value = "0";
      seek.setAttribute("aria-label", "Seek audio");

      const muteBtn = document.createElement("button");
      muteBtn.type = "button";
      muteBtn.className = "audio-btn";
      muteBtn.setAttribute("aria-label", "Mute audio");
      muteBtn.appendChild(makeIcon(VOL_ON_ICON, false));

      const syncUi = () => {
        const dur = audio.duration;
        const cur = audio.currentTime || 0;
        const hasDur = Number.isFinite(dur) && dur > 0;
        const pct = hasDur ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
        seek.value = String(pct);
        seek.style.setProperty("--pct", pct.toFixed(2) + "%");
        timeEl.textContent = formatTime(cur) + " / " + (hasDur ? formatTime(dur) : "--:--");
      };

      const syncPlayIcon = () => {
        const paused = audio.paused;
        playBtn.setAttribute("aria-label", paused ? "Play audio" : "Pause audio");
        playBtn.replaceChildren(makeIcon(paused ? PLAY_ICON : PAUSE_ICON, true));
      };

      const syncMuteIcon = () => {
        const muted = audio.muted || audio.volume === 0;
        muteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
        muteBtn.replaceChildren(makeIcon(muted ? VOL_OFF_ICON : VOL_ON_ICON, false));
      };

      playBtn.addEventListener("click", () => {
        if (audio.paused) {
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
      });
      muteBtn.addEventListener("click", () => {
        audio.muted = !audio.muted;
        syncMuteIcon();
      });
      seek.addEventListener("input", () => {
        const dur = audio.duration;
        if (Number.isFinite(dur) && dur > 0) {
          audio.currentTime = (Number(seek.value) / 100) * dur;
        }
        seek.style.setProperty("--pct", Number(seek.value).toFixed(2) + "%");
      });
      audio.addEventListener("loadedmetadata", syncUi);
      audio.addEventListener("timeupdate", syncUi);
      audio.addEventListener("play", syncPlayIcon);
      audio.addEventListener("pause", syncPlayIcon);
      audio.addEventListener("ended", () => { syncPlayIcon(); syncUi(); });
      audio.addEventListener("error", () => {
        stage.replaceChildren(buildPlaceholderCard(item, "Audio preview unavailable \u2014 click Download to save"));
      });

      player.appendChild(playBtn);
      player.appendChild(timeEl);
      player.appendChild(seek);
      player.appendChild(muteBtn);

      wrap.appendChild(icon);
      wrap.appendChild(title);
      wrap.appendChild(player);
      wrap.appendChild(audio);
      stage.replaceChildren(wrap);
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
    if (token !== activePreviewToken) return;
    console.warn("[Media Viewer] Inline attachment preview failed:", err);
    stage.replaceChildren(buildPlaceholderCard(item, "Inline preview unavailable \u2014 click Download to save"));
  } finally {
    if (activePreviewAbort === controller) activePreviewAbort = null;
  }
}

function renderViewerAndInfo() {
  const stage = document.getElementById("viewer-stage");
  const infoTitle = document.getElementById("info-title");
  const infoBadge = document.getElementById("info-type-badge");
  const infoGrid = document.getElementById("info-grid");
  const infoActions = document.getElementById("info-actions");

  activePreviewToken += 1;
  const previewToken = activePreviewToken;
  revokeActivePreview();

  stage.replaceChildren();
  infoGrid.replaceChildren();
  infoActions.replaceChildren();

  const item = state.filtered.find((it) => it.key === state.selectedKey);
  if (!item) {
    infoTitle.textContent = "File Info";
    infoBadge.style.display = "none";
    infoActions.style.display = "none";
    const ph = document.createElement("div");
    ph.className = "viewer-placeholder";
    const icon = document.createElement("div");
    icon.className = "viewer-placeholder-icon";
    icon.textContent = "\u{1F4C1}";
    const t = document.createElement("div");
    t.className = "viewer-placeholder-title";
    t.textContent = state.filtered.length ? "Select a media pill below" : "No media files found";
    ph.appendChild(icon);
    ph.appendChild(t);
    stage.appendChild(ph);
    return;
  }

  infoTitle.textContent = item.name;
  infoBadge.textContent = isAudioItem(item) ? "Audio" : item.type;
  infoBadge.className = "type-badge " + typeClass(item.type, item);
  infoBadge.style.display = "inline-flex";
  infoActions.style.display = "flex";

  const previewKind =
    item.type === "Attachment" && item.uuid
      ? getAttachmentPreviewKind(item.format, item.mime)
      : "";
  let dimsEl = null;

  addInfoField(infoGrid, "Note", item.noteName);
  if (item.tagsList.length) {
    const tf = document.createElement("div");
    tf.className = "info-field";
    const tl = document.createElement("span");
    tl.className = "info-label";
    tl.textContent = "Tags";
    const tw = document.createElement("div");
    tw.className = "info-tags";
    for (const tag of item.tagsList) {
      const chip = document.createElement("span");
      chip.className = "info-tag";
      chip.textContent = tag;
      tw.appendChild(chip);
    }
    tf.appendChild(tl);
    tf.appendChild(tw);
    infoGrid.appendChild(tf);
  }
  addInfoField(infoGrid, "Format", (item.format || "\u2014").toUpperCase());
  addInfoField(infoGrid, "Source / Host", item.host || (item.isAmplenote ? "Amplenote" : "External"));
  addInfoField(infoGrid, "URL", item.url, true);
  if (item.type === "Image" || (previewKind === "image" && hasHostBridge())) {
    dimsEl = addInfoField(infoGrid, "Dimensions", "Loading\u2026");
  }
  if (item.created) addInfoField(infoGrid, "Created", item.created);
  if (item.updated) addInfoField(infoGrid, "Updated", item.updated);

  if (item.type === "Image" && sanitizeHref(item.url)) {
    const img = document.createElement("img");
    img.src = sanitizeHref(item.url);
    img.alt = item.name;
    img.addEventListener("load", () => {
      if (dimsEl && img.naturalWidth && img.naturalHeight) {
        dimsEl.textContent = img.naturalWidth + " \xD7 " + img.naturalHeight + " px";
      }
    });
    img.addEventListener("error", () => {
      stage.replaceChildren(buildPlaceholderCard(item, "Image preview unavailable (broken or blocked)"));
    });
    stage.appendChild(img);
  } else if (item.type === "Video" && sanitizeHref(item.url)) {
    const video = document.createElement("video");
    video.src = sanitizeHref(item.url);
    video.controls = true;
    video.preload = "metadata";
    video.addEventListener("error", () => {
      stage.replaceChildren(buildPlaceholderCard(item, "Video preview unavailable \u2014 click Download to save"));
    });
    stage.appendChild(video);
  } else if (item.type === "Attachment" && item.uuid && previewKind) {
    if (hasHostBridge()) {
      loadAttachmentPreview(item, stage, previewKind, dimsEl, previewToken);
    } else {
      stage.appendChild(buildPlaceholderCard(item, "Format: " + (item.format || "unknown").toUpperCase() + " \u2022 Open inside Amplenote to preview"));
    }
  } else if (item.type === "Link" && parseYouTubeEmbed(item.url)) {
    const yt = parseYouTubeEmbed(item.url);
    const wrap = document.createElement("div");
    wrap.className = "viewer-yt-wrap";
    const iframe = document.createElement("iframe");
    iframe.className = "viewer-yt-frame";
    iframe.src = yt.embedUrl;
    iframe.title = item.name || "YouTube video";
    iframe.loading = "lazy";
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.setAttribute(
      "allow",
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    );
    const sub = document.createElement("div");
    sub.className = "viewer-yt-sub";
    sub.textContent = "YouTube embed \u2022 If playback is blocked, use Copy URL in the info card";
    wrap.appendChild(iframe);
    wrap.appendChild(sub);
    stage.appendChild(wrap);
  } else {
    const isPdf = item.type === "Attachment" && String(item.format || "").toLowerCase() === "pdf";
    const sub = item.type === "Attachment"
      ? (isPdf
          ? "Inline PDF preview is blocked by Chrome inside Amplenote's sandbox \u2014 click Download to save"
          : "Format: " + (item.format || "unknown").toUpperCase() + " \u2022 Amplenote attachment")
      : item.url;
    stage.appendChild(buildPlaceholderCard(item, sub));
  }

  const mkBtn = (label, iconPaths, onClick) => {
    const b = document.createElement("button");
    b.className = "btn btn-sm";
    if (iconPaths) b.appendChild(svgIcon(iconPaths));
    const s = document.createElement("span");
    s.textContent = label;
    b.appendChild(s);
    b.addEventListener("click", onClick);
    return b;
  };

  if (item.type !== "Link") {
    infoActions.appendChild(mkBtn("Download", DL_ICON_PATHS, () => downloadMediaItem(item)));
  }
  infoActions.appendChild(mkBtn("Copy URL", COPY_ICON_PATHS, () => copyText(item.url, "URL")));
  infoActions.appendChild(mkBtn("Open Note", null, () => openNote(item)));
}

function buildPlaceholderCard(item, subtitle) {
  const ph = document.createElement("div");
  ph.className = "viewer-placeholder";
  const icon = document.createElement("div");
  icon.className = "viewer-placeholder-icon";
  icon.textContent = typeEmoji(item.type, item);
  const title = document.createElement("div");
  title.className = "viewer-placeholder-title";
  title.textContent = item.name;
  const sub = document.createElement("div");
  sub.className = "viewer-placeholder-sub";
  sub.textContent = subtitle || "";
  const actions = document.createElement("div");
  actions.className = "viewer-placeholder-actions";

  if (item.type === "Link") {
    const copyB = document.createElement("button");
    copyB.className = "btn";
    copyB.appendChild(svgIcon(COPY_ICON_PATHS));
    const cs = document.createElement("span");
    cs.textContent = "Copy URL";
    copyB.appendChild(cs);
    copyB.addEventListener("click", () => copyText(item.url, "URL"));
    actions.appendChild(copyB);
  } else {
    const dlB = document.createElement("button");
    dlB.className = "btn";
    dlB.appendChild(svgIcon(DL_ICON_PATHS));
    const ds = document.createElement("span");
    ds.textContent = "Download";
    dlB.appendChild(ds);
    dlB.addEventListener("click", () => downloadMediaItem(item));

    const copyB = document.createElement("button");
    copyB.className = "btn";
    copyB.appendChild(svgIcon(COPY_ICON_PATHS));
    const cs = document.createElement("span");
    cs.textContent = "Copy URL";
    copyB.appendChild(cs);
    copyB.addEventListener("click", () => copyText(item.url, "URL"));

    actions.appendChild(dlB);
    actions.appendChild(copyB);
  }
  ph.appendChild(icon);
  ph.appendChild(title);
  ph.appendChild(sub);
  ph.appendChild(actions);
  return ph;
}

async function triggerDownloadText(content, filename, mime) {
  if (hasHostBridge()) {
    try {
      const res = await callHost("saveExportFile", { content, filename, mime });
      if (res && res.ok) return true;
    } catch (err) {
      console.warn("[Media Viewer] Host saveExportFile failed; falling back to anchor:", err);
    }
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

function getActiveFilterLabel() {
  const parts = [];
  if (state.mediaType !== "all") parts.push(state.mediaType);
  if (state.selectedTags.size > 0) parts.push("Tags: " + [...state.selectedTags].join(", "));
  if (state.search.trim()) parts.push('Search: "' + state.search.trim() + '"');
  return parts.length ? parts.join(" \u2022 ") : "All Media";
}

async function exportFiltered(fmt) {
  const rows = state.filtered;
  if (!rows.length) {
    showToast("Nothing to export");
    return;
  }
  const stamp = new Date().toISOString().slice(0, 10);
  if (fmt === "json") {
    const clean = rows.map((r) => ({
      name: r.name, type: r.type, format: r.format, url: r.url,
      host: r.host, noteName: r.noteName, noteUuid: r.noteUuid,
      tagsList: r.tagsList, created: r.created, updated: r.updated,
    }));
    await triggerDownloadText(JSON.stringify(clean, null, 2), "media-manager-" + stamp + ".json", "application/json");
  } else if (fmt === "csv") {
    const esc = (v) => {
      const s = String(v ?? "");
      const safe = /^[=+@\\t\\r-]/.test(s) ? "'" + s : s;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const header = "Name,Type,Format,URL,Host,Note Name,Note UUID,Tags,Created,Updated";
    const lines = rows.map((r) =>
      [r.name, r.type, r.format, r.url, r.host, r.noteName, r.noteUuid, r.tagsList.join("; "), r.created, r.updated]
        .map(esc).join(",")
    );
    await triggerDownloadText([header, ...lines].join("\\n"), "media-manager-" + stamp + ".csv", "text/csv");
  } else if (fmt === "md") {
    const header = "| Name | Type | Format | Note | Tags | URL |\\n|---|---|---|---|---|---|";
    const lines = rows.map((r) =>
      "| " + [r.name, r.type, r.format, r.noteName, r.tagsList.join(", "), r.url].map((v) => String(v || "").replace(/\\|/g, "\\\\|")).join(" | ") + " |"
    );
    await triggerDownloadText([header, ...lines].join("\\n"), "media-manager-" + stamp + ".md", "text/markdown");
  } else if (fmt === "txt") {
    const blocks = rows.map((r) =>
      [
        "Name: " + r.name,
        "Type: " + r.type,
        "Format: " + (r.format || "\u2014").toUpperCase(),
        "Note: " + r.noteName,
        "Tags: " + (r.tagsList.join(", ") || "\u2014"),
        "URL: " + r.url,
      ].join("\\n")
    );
    await triggerDownloadText(blocks.join("\\n\\n---\\n\\n"), "media-manager-" + stamp + ".txt", "text/plain;charset=utf-8");
  } else if (fmt === "html") {
    const escHtml = (v) =>
      String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const tableRows = rows
      .map((r) => {
        const href = sanitizeHref(r.url);
        const linkCell = href
          ? '<a href="' + escHtml(href) + '" target="_blank" rel="noopener noreferrer">' + escHtml(r.name) + "</a>"
          : escHtml(r.name);
        return (
          "<tr><td>" +
          linkCell +
          "</td><td>" +
          escHtml(r.type) +
          "</td><td>" +
          escHtml((r.format || "\u2014").toUpperCase()) +
          "</td><td>" +
          escHtml(r.noteName) +
          "</td><td>" +
          escHtml(r.tagsList.join(", ")) +
          "</td></tr>"
        );
      })
      .join("\\n");
    const doc =
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      "<title>Amplenote Media Manager Export</title>" +
      "<style>body{font-family:system-ui,-apple-system,sans-serif;background:#0b0f19;color:#f1f5f9;padding:24px;margin:0}" +
      "h1{font-size:20px;margin:0 0 16px}table{width:100%;border-collapse:collapse;background:#131b2e;border-radius:10px;overflow:hidden}" +
      "th,td{padding:10px 12px;border-bottom:1px solid #26334f;text-align:left;font-size:13px}" +
      "th{background:#182238;color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:.04em}" +
      "a{color:#38bdf8;text-decoration:none}a:hover{text-decoration:underline}</style></head><body>" +
      "<h1>Amplenote Media Manager Export (" + rows.length + " items)</h1>" +
      "<table><thead><tr><th>Name</th><th>Type</th><th>Format</th><th>Note</th><th>Tags</th></tr></thead><tbody>" +
      tableRows +
      "</tbody></table></body></html>";
    await triggerDownloadText(doc, "media-manager-" + stamp + ".html", "text/html");
  }
  showToast("Exported " + rows.length + " items as " + fmt.toUpperCase());
}

function wireEvents() {
  document.getElementById("btn-theme").addEventListener("click", () => applyTheme(state.themeIdx + 1));
  document.getElementById("btn-help").addEventListener("click", () => document.getElementById("help-modal").classList.add("open"));
  document.getElementById("btn-help-close").addEventListener("click", () => document.getElementById("help-modal").classList.remove("open"));
  document.getElementById("help-modal").addEventListener("click", (e) => {
    if (e.target.id === "help-modal") document.getElementById("help-modal").classList.remove("open");
  });
  document.getElementById("btn-status-close").addEventListener("click", hideStatusModal);
  document.getElementById("btn-status-x").addEventListener("click", hideStatusModal);

  const toggleSidebar = () => {
    state.sidebarOpen = !state.sidebarOpen;
    document.getElementById("sidebar").classList.toggle("hidden", !state.sidebarOpen);
    syncSidebarBackdrop();
    savePrefs();
  };
  document.getElementById("btn-sidebar").addEventListener("click", toggleSidebar);
  document.getElementById("sidebar-backdrop").addEventListener("click", toggleSidebar);

  const searchBar = document.getElementById("search-bar");
  const searchInput = document.getElementById("search-input");
  document.getElementById("btn-search").addEventListener("click", () => {
    searchBar.classList.toggle("open");
    if (searchBar.classList.contains("open")) searchInput.focus();
  });
  document.getElementById("btn-search-close").addEventListener("click", () => {
    if (searchInput.value) {
      searchInput.value = "";
      state.search = "";
      applyFilters();
    } else {
      searchBar.classList.remove("open");
    }
  });
  const pillsWrap = document.getElementById("pills-wrap");
  pillsWrap.addEventListener("click", (e) => {
    const pill = e.target.closest(".media-pill");
    if (!pill) return;
    const key = pill.getAttribute("data-key");
    const item = itemByKey.get(key);
    if (!item) return;
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      e.stopPropagation();
      const action = actionBtn.getAttribute("data-action");
      if (action === "copy") copyText(item.url, "URL");
      else if (action === "download") downloadMediaItem(item);
      return;
    }
    if (state.selectedKey === item.key) return;
    state.selectedKey = item.key;
    updateSelectedPill(item.key, false);
    renderViewerAndInfo();
  });
  pillsWrap.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const pill = e.target.closest(".media-pill");
    if (!pill || e.target.closest("[data-action]")) return;
    const key = pill.getAttribute("data-key");
    const item = itemByKey.get(key);
    if (!item) return;
    e.preventDefault();
    if (state.selectedKey === item.key) return;
    state.selectedKey = item.key;
    updateSelectedPill(item.key, false);
    renderViewerAndInfo();
  });
  pillsWrap.addEventListener("scroll", () => {
    if (renderedPillCount >= state.filtered.length) return;
    if (pillsWrap.scrollTop + pillsWrap.clientHeight >= pillsWrap.scrollHeight - 240) {
      appendPillBatch(PILLS_BATCH_SIZE);
    }
  }, { passive: true });

  const debouncedSearch = debounce(() => {
    state.search = searchInput.value;
    applyFilters();
  }, 90);
  searchInput.addEventListener("input", debouncedSearch);

  const tagSearchInput = document.getElementById("tag-search");
  const debouncedTagSearch = debounce(() => {
    state.tagSearch = tagSearchInput.value;
    renderTagTree();
  }, 90);
  tagSearchInput.addEventListener("input", debouncedTagSearch);
  document.getElementById("btn-clear-tags").addEventListener("click", () => {
    state.selectedTags.clear();
    renderTagTree();
    applyFilters();
  });

  const setTagMode = (mode) => {
    state.tagMode = mode;
    document.getElementById("btn-tag-free").classList.toggle("active", mode === "FREE");
    document.getElementById("btn-tag-or").classList.toggle("active", mode === "OR");
    document.getElementById("btn-tag-and").classList.toggle("active", mode === "AND");
    if (mode === "FREE" && state.selectedTags.size > 1) {
      const first = [...state.selectedTags][0];
      state.selectedTags.clear();
      state.selectedTags.add(first);
      renderTagTree();
    }
    savePrefs();
    applyFilters();
  };
  document.getElementById("btn-tag-free").addEventListener("click", () => setTagMode("FREE"));
  document.getElementById("btn-tag-or").addEventListener("click", () => setTagMode("OR"));
  document.getElementById("btn-tag-and").addEventListener("click", () => setTagMode("AND"));

  document.querySelectorAll("[data-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mediaType = btn.getAttribute("data-type");
      document.querySelectorAll("[data-type]").forEach((b) => b.classList.toggle("active", b === btn));
      buildTagTree(state.items);
      for (const selected of [...state.selectedTags]) {
        if (selected === "__UNTAGGED__") {
          if (state.untaggedCount <= 0) state.selectedTags.delete(selected);
        } else if (!state.items.some((it) => itemMatchesMediaType(it, state.mediaType) && itemMatchesTag(it, selected))) {
          state.selectedTags.delete(selected);
        }
      }
      renderTagTree();
      applyFilters();
    });
  });

  const ytFilterBtn = document.getElementById("btn-yt-filter");
  if (ytFilterBtn) {
    ytFilterBtn.addEventListener("click", () => {
      state.onlyYouTube = !state.onlyYouTube;
      ytFilterBtn.classList.toggle("active", state.onlyYouTube);
      ytFilterBtn.setAttribute("aria-pressed", String(state.onlyYouTube));
      buildTagTree(state.items);
      for (const selected of [...state.selectedTags]) {
        if (selected === "__UNTAGGED__") {
          if (state.untaggedCount <= 0) state.selectedTags.delete(selected);
        } else if (!state.items.some((it) => itemMatchesMediaType(it, state.mediaType) && itemMatchesTag(it, selected))) {
          state.selectedTags.delete(selected);
        }
      }
      renderTagTree();
      applyFilters();
    });
  }

  document.getElementById("btn-reset-filters").addEventListener("click", () => {
    state.selectedTags.clear();
    state.search = "";
    state.tagSearch = "";
    state.mediaType = "all";
    state.onlyYouTube = false;
    state.tagMode = "FREE";
    if (ytFilterBtn) {
      ytFilterBtn.classList.remove("active");
      ytFilterBtn.setAttribute("aria-pressed", "false");
    }
    searchInput.value = "";
    tagSearchInput.value = "";
    searchBar.classList.remove("open");
    document.getElementById("btn-tag-free").classList.add("active");
    document.getElementById("btn-tag-or").classList.remove("active");
    document.getElementById("btn-tag-and").classList.remove("active");
    document.querySelectorAll("[data-type]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-type") === "all"));
    savePrefs();
    buildTagTree(state.items);
    renderTagTree();
    applyFilters();
  });

  const expDrop = document.getElementById("export-dropdown");
  document.getElementById("btn-export").addEventListener("click", (e) => {
    e.stopPropagation();
    expDrop.classList.toggle("open");
  });
  document.addEventListener("click", () => expDrop.classList.remove("open"));
  expDrop.querySelectorAll("[data-export]").forEach((btn) => {
    btn.addEventListener("click", () => {
      exportFiltered(btn.getAttribute("data-export"));
      expDrop.classList.remove("open");
    });
  });

  if (hasHostBridge()) {
    const refreshBtn = document.getElementById("btn-refresh");
    const clearBtn = document.getElementById("btn-clear-cache");
    const saveNoteBtn = document.getElementById("btn-save-note");
    refreshBtn.style.display = "inline-flex";
    clearBtn.style.display = "inline-flex";
    saveNoteBtn.style.display = "inline-flex";

    saveNoteBtn.addEventListener("click", async () => {
      if (!state.filtered.length) {
        showToast("No filtered items to save");
        return;
      }
      showToast("Saving " + state.filtered.length + " items as a note\u2026");
      try {
        const payloadItems = state.filtered.map((r) => ({
          name: r.name,
          type: r.type,
          format: r.format,
          url: r.url,
          noteName: r.noteName,
          tagsList: r.tagsList,
        }));
        const res = await callHost("saveAsNote", {
          items: payloadItems,
          filterLabel: getActiveFilterLabel(),
        });
        if (res && res.ok) {
          showToast("Saved note with " + res.count + " items");
        } else {
          showToast("Save failed: " + ((res && res.reason) || "Unknown error"));
        }
      } catch (err) {
        showToast("Save failed: " + ((err && err.message) || err));
      }
    });

    refreshBtn.addEventListener("click", async () => {
      const prevItems = state.items;
      const prevIds = new Set(prevItems.map((it) => it.noteUuid + "|" + it.type + "|" + it.url));
      const startTime = Date.now();
      const metaEl = document.getElementById("status-meta");
      const updateBusyMeta = () => {
        const secs = Math.floor((Date.now() - startTime) / 1000);
        const lines = [
          "Current index: " + prevItems.length + " items" + (CONFIG.noteCount ? " across " + CONFIG.noteCount + " notes" : ""),
          "Elapsed: " + secs + "s \u2014 scanning attachments, images, videos & links",
        ];
        metaEl.textContent = lines.join("\\n");
        metaEl.style.display = "block";
      };

      if (hideStatusModal._timer) clearInterval(hideStatusModal._timer);
      showStatusModal("busy", "Refreshing Media Cache\u2026", "Rescanning your Amplenote notes for attachments, images, videos, and links. Please keep this tab open.");
      updateBusyMeta();
      hideStatusModal._timer = setInterval(updateBusyMeta, 1000);

      try {
        const scopePayload = CONFIG.scope && (CONFIG.scope.noteUuid || CONFIG.scope.tagNamesOr || CONFIG.scope.tagNamesAnd)
          ? CONFIG.scope
          : undefined;
        const res = await callHost("refresh", scopePayload);
        if (hideStatusModal._timer) {
          clearInterval(hideStatusModal._timer);
          hideStatusModal._timer = null;
        }
        if (res && res.ok === false) {
          showStatusModal("error", "Refresh Failed", String(res.reason || "Refresh was rejected."));
          return;
        }
        if (res && Array.isArray(res.items)) {
          const newItems = normalizeItems(res.items);
          const newIds = new Set(newItems.map((it) => it.noteUuid + "|" + it.type + "|" + it.url));
          let added = 0;
          let removed = 0;
          for (const id of newIds) if (!prevIds.has(id)) added += 1;
          for (const id of prevIds) if (!newIds.has(id)) removed += 1;

          const counts = { Attachment: 0, Image: 0, Video: 0, Link: 0 };
          for (const it of newItems) {
            if (Object.prototype.hasOwnProperty.call(counts, it.type)) counts[it.type] += 1;
          }

          state.items = newItems;
          CONFIG.noteCount = res.noteCount || 0;
          CONFIG.refreshedAt = res.refreshedAt || CONFIG.refreshedAt;
          buildTagTree(state.items);
          renderTagTree();
          applyFilters();
          updateRefreshPill(res.refreshedAt, "scan");

          const elapsedMs = Number.isFinite(res.durationMs) ? res.durationMs : (Date.now() - startTime);
          const elapsedStr = elapsedMs >= 1000 ? (elapsedMs / 1000).toFixed(1) + "s" : elapsedMs + "ms";
          const deltaStr = added === 0 && removed === 0
            ? "No changes since last scan"
            : [added ? "+" + added + " added" : "", removed ? "-" + removed + " removed" : ""].filter(Boolean).join(", ");
          const isScopedResponse = Boolean(res.scoped || CONFIG.scoped);
          const cacheStr = isScopedResponse
            ? "Scoped view (not cached)"
            : (res.cacheDegraded ? "In-memory fallback (localStorage quota exceeded)" : "Saved to browser cache");
          const metaLines = [
            "Total: " + state.items.length + " media items across " + (res.noteCount || 0) + " notes" +
              (res.failedCount ? " (" + res.failedCount + " failed)" : ""),
            "Breakdown: " + counts.Attachment + " attachments \u2022 " + counts.Image + " images \u2022 " + counts.Video + " videos \u2022 " + counts.Link + " links",
            "Changes: " + deltaStr,
            "Duration: " + elapsedStr + " \u2022 " + cacheStr,
          ];
          showStatusModal("done", "Refresh Complete", "Your media index is up to date.", metaLines.join("\\n"));
        } else {
          showStatusModal("error", "Refresh Failed", "Unexpected response from plugin.");
        }
      } catch (err) {
        if (hideStatusModal._timer) {
          clearInterval(hideStatusModal._timer);
          hideStatusModal._timer = null;
        }
        showStatusModal("error", "Refresh Failed", String(err && err.message || err));
      }
    });

    clearBtn.addEventListener("click", async () => {
      try {
        await callHost("clearCache");
        showToast("Cache cleared \u2014 next open will rescan");
        updateRefreshPill("", "");
      } catch (err) {
        showToast("Failed to clear cache");
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName || "").toLowerCase();
    const inInput = tag === "input" || tag === "textarea";
    const helpModal = document.getElementById("help-modal");
    const statusModal = document.getElementById("status-modal");
    if (helpModal.classList.contains("open")) {
      if (e.key === "Escape") helpModal.classList.remove("open");
      return;
    }
    if (statusModal.classList.contains("open")) {
      if (e.key === "Escape" && !document.getElementById("btn-status-close").disabled) hideStatusModal();
      return;
    }
    if (e.key === "Escape") {
      expDrop.classList.remove("open");
      if (e.target === tagSearchInput && tagSearchInput.value) {
        tagSearchInput.value = "";
        state.tagSearch = "";
        renderTagTree();
      } else if (inInput && searchInput.value) {
        searchInput.value = "";
        state.search = "";
        applyFilters();
      } else {
        searchBar.classList.remove("open");
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      searchBar.classList.add("open");
      searchInput.focus();
      return;
    }
    if (inInput) return;
    if (e.key === "/") {
      e.preventDefault();
      searchBar.classList.add("open");
      searchInput.focus();
    } else if (e.key.toLowerCase() === "t") {
      applyTheme(state.themeIdx + 1);
    } else if (e.key === "?" || e.key.toLowerCase() === "h") {
      helpModal.classList.add("open");
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      if (tag === "button" || tag === "select" || tag === "a") return;
      if (!state.filtered.length) return;
      const idx = state.filtered.findIndex((it) => it.key === state.selectedKey);
      const next = e.key === "ArrowRight"
        ? (idx + 1) % state.filtered.length
        : (idx - 1 + state.filtered.length) % state.filtered.length;
      if (next >= renderedPillCount) {
        appendPillBatch(next - renderedPillCount + PILLS_BATCH_SIZE);
      }
      state.selectedKey = state.filtered[next].key;
      updateSelectedPill(state.selectedKey, true);
      renderViewerAndInfo();
    }
  });
}

(function init() {
  const savedTheme = safeStorageGet(CONFIG.themeKey);
  if (savedTheme) {
    const idx = THEMES.findIndex((t) => t.id === savedTheme);
    if (idx >= 0) state.themeIdx = idx;
  }
  applyTheme(state.themeIdx);

  const savedPrefs = safeStorageGet(CONFIG.prefsKey);
  if (savedPrefs) {
    try {
      const p = JSON.parse(savedPrefs);
      if (typeof p.sidebarOpen === "boolean") state.sidebarOpen = p.sidebarOpen;
      if (p.tagMode === "FREE" || p.tagMode === "OR" || p.tagMode === "AND") state.tagMode = p.tagMode;
    } catch {}
  }

  document.getElementById("sidebar").classList.toggle("hidden", !state.sidebarOpen);
  syncSidebarBackdrop();
  document.getElementById("btn-tag-free").classList.toggle("active", state.tagMode === "FREE");
  document.getElementById("btn-tag-or").classList.toggle("active", state.tagMode === "OR");
  document.getElementById("btn-tag-and").classList.toggle("active", state.tagMode === "AND");

  buildTagTree(state.items);
  renderTagTree();
  applyFilters();
  updateRefreshPill(CONFIG.refreshedAt, CONFIG.loadMode);
  wireEvents();

  if (CONFIG.loadMode === "error" && CONFIG.scanError) {
    showStatusModal("error", "Scan Failed", CONFIG.scanError);
  } else if (CONFIG.cacheDegraded) {
    showToast("Cache exceeds localStorage quota; using in-memory cache");
  }
})();
${scriptClose}
</body>
</html>`;
}

// anp-14-media-manager/lib/features/viewer.js
var normalizeTagArg = (value) => Array.isArray(value) ? value.filter((item) => typeof item === "string").join(",") : typeof value === "string" ? value : "";
async function openMediaViewerFullScreen(app, options = {}) {
  setPluginStatus(
    app,
    "Loading Media Manager\u2026 This may take time based on your system speed and number of notes."
  );
  try {
    try {
      await openFullScreenViewer(app, options);
    } catch (err) {
      console.error("[Media Manager] Failed to open Full Screen Viewer:", err);
      await app.alert(
        `Failed to open Media Manager Full Screen Viewer: ${err?.message || err}`
      );
      return;
    }
    try {
      const { YYMMDD, HHMMSS } = getCurrentDateTime();
      const scope = options.noteUuid ? `Single Note (${options.noteUuid})` : "All Notes (Cached)";
      await logAuditEntry(
        app,
        `
- **Media Manager Option:** Full Screen Viewer, **Scope:** ${scope}, **At:** ${YYMMDD}_${HHMMSS}.
`
      );
    } catch (err) {
      console.error("[Media Manager] Viewer opened but audit logging failed:", err);
    }
  } finally {
    setPluginStatus(app, "");
  }
}
async function renderMediaEmbed(app, args = {}) {
  const noteUuid = typeof args?.noteUuid === "string" ? args.noteUuid.trim() : "";
  const tagNamesOr = normalizeTagArg(args?.tagNamesOr);
  const tagNamesAnd = normalizeTagArg(args?.tagNamesAnd);
  const isScoped = Boolean(noteUuid || tagNamesOr || tagNamesAnd);
  const scope = { noteUuid, tagNamesOr, tagNamesAnd };
  if (noteUuid && !isValidUuid(noteUuid, { allowLocal: true })) {
    return buildMediaViewerHtml([], {
      isEmbed: true,
      title: "Amplenote Media Manager",
      loadMode: "error",
      scanError: "Invalid note UUID.",
      scoped: true,
      scope
    });
  }
  let items = [];
  let refreshedAt = "";
  let noteCount = 0;
  let failedCount = 0;
  let title = "Amplenote Media Manager";
  let loadMode = "scan";
  let scanError = "";
  let cacheDegraded = false;
  if (!isScoped && !args?.refresh) {
    const cached = loadMediaCache();
    if (cached && Array.isArray(cached.items)) {
      return buildMediaViewerHtml(cached.items, {
        refreshedAt: cached.refreshedAt || "",
        isEmbed: true,
        title,
        loadMode: "cache",
        noteCount: cached.noteCount || 0,
        failedCount: cached.failedCount || 0,
        cacheDegraded: Boolean(cached.degraded),
        scope
      });
    }
  }
  setPluginStatus(
    app,
    "Scanning notes for attachments, images, videos, and links\u2026"
  );
  try {
    const scanResult = await scanNotesMedia(app, {
      noteUuid,
      tagNamesOr,
      tagNamesAnd
    });
    items = scanResult.items;
    noteCount = scanResult.noteCount || 0;
    failedCount = scanResult.failedCount || 0;
    refreshedAt = (/* @__PURE__ */ new Date()).toISOString();
    if (!isScoped) {
      const saved = saveMediaCache(items, refreshedAt, {
        noteCount,
        failedCount
      });
      cacheDegraded = Boolean(saved.degraded);
    } else if (noteUuid) {
      title = "Note Media Viewer";
    } else {
      title = "Tag Media Viewer";
    }
  } catch (err) {
    console.error("[Media Manager] renderEmbed scan failed:", err);
    scanError = err?.message || String(err);
    const fallback = loadMediaCache();
    if (fallback && Array.isArray(fallback.items) && fallback.items.length) {
      items = fallback.items;
      refreshedAt = fallback.refreshedAt || "";
      noteCount = fallback.noteCount || 0;
      failedCount = fallback.failedCount || 0;
      loadMode = "cache";
      scanError = "";
      cacheDegraded = Boolean(fallback.degraded);
    } else {
      loadMode = "error";
    }
  } finally {
    setPluginStatus(app, "");
  }
  return buildMediaViewerHtml(items, {
    refreshedAt,
    isEmbed: true,
    title,
    loadMode,
    noteCount,
    failedCount,
    scanError,
    scoped: isScoped,
    scope,
    cacheDegraded
  });
}
async function handleMediaEmbedCall(app, action, payload) {
  if (action === "refresh") {
    const payloadObj = payload && typeof payload === "object" ? payload : {};
    const noteUuid = typeof payloadObj.noteUuid === "string" ? payloadObj.noteUuid.trim() : "";
    const tagNamesOr = normalizeTagArg(payloadObj.tagNamesOr);
    const tagNamesAnd = normalizeTagArg(payloadObj.tagNamesAnd);
    if (noteUuid && !isValidUuid(noteUuid, { allowLocal: true })) {
      return { ok: false, reason: "Invalid note UUID." };
    }
    const scoped = Boolean(noteUuid || tagNamesOr || tagNamesAnd);
    const startMs = Date.now();
    setPluginStatus(
      app,
      "Refreshing media cache\u2026 This may take time based on your system speed and number of notes."
    );
    try {
      const { items, noteCount, failedCount } = scoped ? await scanNotesMedia(app, { noteUuid, tagNamesOr, tagNamesAnd }) : await scanNotesMedia(app);
      const refreshedAt = (/* @__PURE__ */ new Date()).toISOString();
      const durationMs = Math.max(0, Date.now() - startMs);
      const saved = scoped ? null : saveMediaCache(items, refreshedAt, {
        noteCount,
        failedCount
      });
      return {
        items,
        refreshedAt,
        noteCount,
        failedCount: failedCount || 0,
        durationMs,
        scoped,
        cacheDegraded: Boolean(saved?.degraded)
      };
    } finally {
      setPluginStatus(app, "");
    }
  }
  if (action === "clearCache") {
    clearMediaCache();
    return { ok: true };
  }
  if (action === "openNote" && typeof payload === "string" && payload) {
    if (!isValidUuid(payload, { allowLocal: true })) {
      return { ok: false, reason: "Invalid note UUID." };
    }
    await navigateToNote(app, payload);
    return { ok: true };
  }
  if (action === "getAttachmentUrl" && typeof payload === "string" && payload) {
    if (!isValidUuid(payload, { allowLocal: false })) {
      throw new Error("Invalid attachment UUID.");
    }
    const url = await getAttachmentURLByUUID(app, payload);
    return { url };
  }
  if (action === "downloadMedia" && payload && typeof payload === "object") {
    const type = String(payload.type || "");
    const uuid = typeof payload.uuid === "string" ? payload.uuid : "";
    const rawUrl = typeof payload.url === "string" ? payload.url : "";
    const filename = String(payload.name || "media");
    setPluginStatus(app, `Downloading ${filename}\u2026`);
    try {
      let targetUrl = rawUrl;
      if (type === "Attachment") {
        if (!uuid) {
          return { ok: false, reason: "Missing attachment UUID." };
        }
        if (!isValidUuid(uuid, { allowLocal: false })) {
          return { ok: false, reason: "Invalid attachment UUID." };
        }
        targetUrl = await getAttachmentURLByUUID(app, uuid);
      }
      return await saveRemoteUrlViaHost(app, targetUrl, filename);
    } catch (err) {
      console.error("[Media Manager] downloadMedia failed:", err);
      return {
        ok: false,
        reason: err?.message || String(err)
      };
    } finally {
      setPluginStatus(app, "");
    }
  }
  if (action === "saveExportFile" && payload && typeof payload === "object") {
    const content = typeof payload.content === "string" ? payload.content : "";
    const filename = sanitizeDownloadFilename(
      payload.filename,
      "media-manager-export.txt"
    );
    const mime = String(payload.mime || "text/plain;charset=utf-8");
    if (typeof app?.saveFile !== "function") {
      return { ok: false, reason: "app.saveFile unavailable" };
    }
    try {
      const blob = new Blob([content], { type: mime });
      await app.saveFile(blob, filename);
      return { ok: true, filename, size: blob.size };
    } catch (err) {
      console.error("[Media Manager] saveExportFile failed:", err);
      return { ok: false, reason: err?.message || String(err) };
    }
  }
  if (action === "saveAsNote" && payload && typeof payload === "object") {
    const items = Array.isArray(payload.items) ? payload.items : [];
    const filterLabel = String(payload.filterLabel || "All Media");
    const { YYMMDD, HHMMSS } = getCurrentDateTime();
    const noteName = `Media Manager Snapshot (${filterLabel}) - ${YYMMDD}_${HHMMSS}`;
    if (items.length === 0) {
      return { ok: false, reason: "No filtered items to save." };
    }
    setPluginStatus(app, "Saving filtered media list as a note\u2026");
    try {
      const counts = { Attachment: 0, Image: 0, Video: 0, Link: 0 };
      const rows = items.map((it) => {
        const type = String(it.type || "Link");
        if (Object.prototype.hasOwnProperty.call(counts, type)) counts[type] += 1;
        const name = cleanDisplayText(it.name || "Untitled", {
          decodeUrl: type !== "Link",
          stripInlineMarkdown: type === "Link" || type === "Video"
        }).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
        const noteNameClean = cleanDisplayText(it.noteName || "Untitled Note", {
          stripInlineMarkdown: true
        }).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
        const fmt = String(it.format || "\u2014").toUpperCase();
        const tags = (Array.isArray(it.tagsList) ? it.tagsList.join(", ") : "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
        const url = String(it.url || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
        return `| ${name} | ${type} | ${fmt} | ${noteNameClean} | ${tags} | ${url} |`;
      });
      const content = [
        `# Media Manager Snapshot`,
        ``,
        `- **Filter:** ${filterLabel}`,
        `- **Total:** ${items.length} items (${counts.Attachment} attachments, ${counts.Image} images, ${counts.Video} videos, ${counts.Link} links)`,
        `- **Generated:** ${YYMMDD}_${HHMMSS}`,
        ``,
        `| Name | Type | Format | Note | Tags | URL |`,
        `| --- | --- | --- | --- | --- | --- |`,
        ...rows,
        ``
      ].join("\n");
      const noteUUID = await createReportNote(app, noteName, REPORT_TAG, content);
      await logAuditEntry(
        app,
        `
- **Media Manager Option:** Viewer Save as Note, **Filter:** ${filterLabel}, **Items:** ${items.length}, **At:** ${YYMMDD}_${HHMMSS}.
`
      );
      if (noteUUID) {
        await navigateToNote(app, noteUUID);
      }
      return { ok: true, noteUUID, noteName, count: items.length };
    } catch (err) {
      console.error("[Media Manager] saveAsNote failed:", err);
      return { ok: false, reason: err?.message || String(err) };
    } finally {
      setPluginStatus(app, "");
    }
  }
  return { ok: false, reason: `Unknown action: ${String(action)}` };
}

// anp-14-media-manager/media-manager.js
var plugin = {
  appOption: {
    "Viewer! (Full Screen)": openMediaViewerFullScreen,
    "Report!": runReport,
    "Lists!": runLists,
    "Download!": runDownload
  },
  linkOption: {
    Download: runLinkDownload
  },
  renderEmbed: renderMediaEmbed,
  onEmbedCall: handleMediaEmbedCall
};
var media_manager_default = plugin;


return media_manager_default;
})()