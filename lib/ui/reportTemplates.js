import { ATTACHMENT_HELP_URL, HORIZONTAL_LINE } from "../constants.js";
import { formatDateTime } from "../utils/dateUtils.js";
import {
  cleanDisplayText,
  escapeMarkdownTableCell,
} from "../utils/formatters.js";

const dashOrCount = (count) => (count === 0 ? 0 : count);
const safeNoteTitle = (name) =>
  escapeMarkdownTableCell(
    cleanDisplayText(name, { stripInlineMarkdown: true }) || "Untitled Note"
  );
const safeTags = (tags) => {
  const text = Array.isArray(tags)
    ? tags.filter(Boolean).join(", ")
    : String(tags ?? "");
  return escapeMarkdownTableCell(text);
};

/**
 * Builds the intro and table header for the Basic report.
 * @param {string | undefined} tagNamesAnd
 * @param {string | undefined} tagNamesOr
 * @returns {string}
 */
export function buildBasicReportHeader(tagNamesAnd, tagNamesOr) {
  return (
    `
# Welcome to your Markdown Media Manager: Report (Basic). <!-- {"collapsed":true} -->
Here you can find the count of All Basic Media in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- (1) \`Attachments [Through API]\`, 
- (2) \`All Images [Through API]\`, (3) \`Amplenote Images [Images hosted by Amplenote]\`, (4) \`Non-Amplenote Hosted Images [Images hosted on the Web]\`, 
- (5) \`Amplenote Videos [Videos hosted by Amplenote]\`, 
- (6) \`Links [Normal Non-Amplenote links].\`
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
` +
    "| `Note` 🔗 | `Tags` 🏷️ | `Attachments` 📃 | `Images` 🖼️ | `Amplenote Images` ☁️ | `Non-Amplenote Images` 🌐 | `Amplenote Videos` 🎞️ | `Links` 🔗 |\n" +
    "|---------|---------|---------------|-----------|---------------------|------------------------|---------------------|----------|\n" +
    "|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|\n"
  );
}

/**
 * Formats a single note row for the Basic report table.
 * @param {{ name: string, uuid: string, tags: Array<string> }} note
 * @param {{ attachments: number, images: number, ampleNoteImages: number, nonAmpleNoteImages: number, videos: number, links: number }} counts
 * @returns {string}
 */
export function buildBasicReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.attachments)} | ${dashOrCount(counts.images)} | ${dashOrCount(counts.ampleNoteImages)} | ${dashOrCount(counts.nonAmpleNoteImages)} | ${dashOrCount(counts.videos)} | ${dashOrCount(counts.links)} |\n`;
}

/** @returns {string} Total sum footer row for the Basic report table. */
export function buildBasicReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}

/**
 * Builds the intro and table header for the Advanced Attachments report.
 * @param {string | undefined} tagNamesAnd
 * @param {string | undefined} tagNamesOr
 * @returns {string}
 */
export function buildAttachmentsReportHeader(tagNamesAnd, tagNamesOr) {
  return (
    `
# Welcome to your Markdown Media Manager: Report (Advanced - Attachments). <!-- {"collapsed":true} -->
Here you can find the count of All Attachments in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.xlsx\`** 🟩 | **\`.xls\`** 🟩 — Excel Spreadsheet files, commonly used for storing data in tabular form, calculations, charts, and pivot tables.
- **\`.docx\`** 🟦 | **\`.doc\`** 🟦 — Microsoft Word documents, frequently used for creating text documents with formatting, images, and other media.
- **\`.pptx\`** 🟧 | **\`.ppt\`** 🟧 — PowerPoint presentations, used for creating slide shows with text, images, and multimedia elements.
- **\`.pdf\`** 🟠 — Portable Document Format, a widely-used format for presenting documents that appear the same across different devices.
- **\`.json\`** 🟨 — JSON data files.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
` +
    "| `Note` 🔗 | `Tags` 🏷️ | `.xlsx` 🟩 | `.xls` 🟩 | `.docx` 🟦 | `.doc` 🟦 | `.pptx` 🟧 | `.ppt` 🟧 | `.pdf` 🟠 | `.json` 🟨 |\n" +
    "|---------|---------|----------|---------|----------|--------|----------|---------|---------|----------|\n" +
    "|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|\n"
  );
}

/**
 * Formats a single note row for the Advanced Attachments report table.
 * @param {{ name: string, uuid: string, tags: Array<string> }} note
 * @param {{ xlsx: Array, xls: Array, docx: Array, doc: Array, pptx: Array, ppt: Array, pdf: Array, json: Array }} counts
 * @returns {string}
 */
export function buildAttachmentsReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.xlsx.length)} | ${dashOrCount(counts.xls.length)} | ${dashOrCount(counts.docx.length)} | ${dashOrCount(counts.doc.length)} | ${dashOrCount(counts.pptx.length)} | ${dashOrCount(counts.ppt.length)} | ${dashOrCount(counts.pdf.length)} | ${dashOrCount((counts.json || []).length)} |\n`;
}

/** @returns {string} Total sum footer row for the Attachments report table. */
export function buildAttachmentsReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}

/**
 * Builds the intro and table header for the Advanced Images report.
 * @param {string | undefined} tagNamesAnd
 * @param {string | undefined} tagNamesOr
 * @returns {string}
 */
export function buildImagesReportHeader(tagNamesAnd, tagNamesOr) {
  return (
    `
# Welcome to your Markdown Media Manager: Report (Advanced - Images). <!-- {"collapsed":true} -->
Here you can find the count of most common Image extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.jpg\`** 🖼️ | **\`.jpeg\`** 🖼️ — JPEG image files, commonly used for photographs and web images, providing good compression with decent quality.
- **\`.png\`** 🖼️ — PNG image files, often used for web graphics and images requiring transparency, with lossless compression.
- **\`.gif\`** 🎞️ — GIF image files, popular for simple animations and web graphics, limited to 256 colors.
- **\`.bmp\`** 🖼️ — BMP files, uncompressed and typically large, used for storing high-quality images in older systems.
- **\`.webp\`** 🖼️ — WebP image files, modern format with strong compression and transparency support.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
` +
    "| `Note` 🔗 | `Tags` 🏷️ | `.jpg/.jpeg` 🖼️ | `.png` 🖼️ | `.gif` 🎞️ | `.bmp` 🖼️ | `.webp` 🖼️ | `Others` 🖼️ |\n" +
    "|---------|---------|------------|------|------|------|-------|--------|\n" +
    "|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|\n"
  );
}

/**
 * Formats a single note row for the Advanced Images report table.
 * @param {{ name: string, uuid: string, tags: Array<string> }} note
 * @param {{ jpg: Array, png: Array, gif: Array, bmp: Array, webp: Array, others: Array }} counts
 * @returns {string}
 */
export function buildImagesReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.jpg.length)} | ${dashOrCount(counts.png.length)} | ${dashOrCount(counts.gif.length)} | ${dashOrCount(counts.bmp.length)} | ${dashOrCount((counts.webp || []).length)} | ${dashOrCount(counts.others.length)} |\n`;
}

/** @returns {string} Total sum footer row for the Images report table. */
export function buildImagesReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}

/**
 * Builds the intro and table header for the Advanced Videos report.
 * @param {string | undefined} tagNamesAnd
 * @param {string | undefined} tagNamesOr
 * @returns {string}
 */
export function buildVideosReportHeader(tagNamesAnd, tagNamesOr) {
  return (
    `
# Welcome to your Markdown Media Manager: Report (Advanced - Videos). <!-- {"collapsed":true} -->
Here you can find the count of most common Video extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.mp4\` 🎥** — Video file formats commonly used for storing digital video. MP4 is widely supported across platforms.
- **\`.mov\` 🎥** — MOV is primarily used by Apple's QuickTime.
- **\`.mpg\` 🎞️** — A standard format for video compression and distribution, particularly for DVDs and digital broadcasting.
- **\`.webm\` 🎬** — An open-source, royalty-free format designed for delivering high-quality video through web browsers.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
` +
    "| `Note` 🔗 | `Tags` 🏷️ | `.mp4` 🎥 | `.mov` 🎥 | `.mpg` 🎞️ | `.webm` 🎬 |\n" +
    "|---------|---------|---------|--------|---------|----------|\n" +
    "|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|\n"
  );
}

/**
 * Formats a single note row for the Advanced Videos report table.
 * @param {{ name: string, uuid: string, tags: Array<string> }} note
 * @param {{ mp4: Array, mov: Array, mpg: Array, webm: Array }} counts
 * @returns {string}
 */
export function buildVideosReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount(counts.mp4.length)} | ${dashOrCount(counts.mov.length)} | ${dashOrCount(counts.mpg.length)} | ${dashOrCount(counts.webm.length)} |\n`;
}

/** @returns {string} Total sum footer row for the Videos report table. */
export function buildVideosReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}

/**
 * Builds the intro and table header for the Advanced Audio report.
 * @param {string | undefined} tagNamesAnd
 * @param {string | undefined} tagNamesOr
 * @returns {string}
 */
export function buildAudioReportHeader(tagNamesAnd, tagNamesOr) {
  return (
    `
# Welcome to your Markdown Media Manager: Report (Advanced - Audio). <!-- {"collapsed":true} -->
Here you can find the count of supported Audio attachment extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.aac\`**, **\`.mid\`**, **\`.m4a\`**, **\`.mp3\`**, **\`.mpeg\`**, **\`.mp4\`** (audio MIME), **\`.ogg\`**, **\`.wav\`**, **\`.flac\`**
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
` +
    "| `Note` 🔗 | `Tags` 🏷️ | `.aac` 🎵 | `.mid` 🎵 | `.m4a` 🎵 | `.mp3` 🎵 | `.mpeg` 🎵 | `.mp4` 🎵 | `.ogg` 🎵 | `.wav` 🎵 | `.flac` 🎵 |\n" +
    "|---------|---------|---------|---------|---------|---------|----------|---------|---------|---------|----------|\n" +
    "|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|\n"
  );
}

/**
 * Formats a single note row for the Advanced Audio report table.
 * @param {{ name: string, uuid: string, tags: Array<string> }} note
 * @param {{ aac: Array, mid: Array, m4a: Array, mp3: Array, mpeg: Array, mp4: Array, ogg: Array, wav: Array, flac: Array }} counts
 * @returns {string}
 */
export function buildAudioReportRow(note, counts) {
  return `| [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) | ${safeTags(note.tags)} | ${dashOrCount((counts.aac || []).length)} | ${dashOrCount((counts.mid || []).length)} | ${dashOrCount((counts.m4a || []).length)} | ${dashOrCount((counts.mp3 || []).length)} | ${dashOrCount((counts.mpeg || []).length)} | ${dashOrCount((counts.mp4 || []).length)} | ${dashOrCount((counts.ogg || []).length)} | ${dashOrCount((counts.wav || []).length)} | ${dashOrCount((counts.flac || []).length)} |\n`;
}

/** @returns {string} Total sum footer row for the Audio report table. */
export function buildAudioReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}

/**
 * Builds the introductory Markdown header for a Lists! report.
 * @param {string} objectType
 * @param {string} listFormat
 * @param {string | undefined} tagNamesAnd
 * @param {string | undefined} tagNamesOr
 * @returns {string}
 */
export function buildListHeader(objectType, listFormat, tagNamesAnd, tagNamesOr) {
  if (objectType === "all-attachments") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Attachments in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.xlsx\`** 🟩 | **\`.xls\`** 🟩 — Excel Spreadsheet files, commonly used for storing data in tabular form, calculations, charts, and pivot tables.
- **\`.docx\`** 🟦 | **\`.doc\`** 🟦 — Microsoft Word documents, frequently used for creating text documents with formatting, images, and other media.
- **\`.pptx\`** 🟧 | **\`.ppt\`** 🟧 — PowerPoint presentations, used for creating slide shows with text, images, and multimedia elements.
- **\`.pdf\`** 🟠 — Portable Document Format, a widely-used format for presenting documents that appear the same across different devices.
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
- **\`.jpg\`** 🖼️ | **\`.jpeg\`** 🖼️ — JPEG image files, commonly used for photographs and web images, providing good compression with decent quality.
- **\`.png\`** 🖼️ — PNG image files, often used for web graphics and images requiring transparency, with lossless compression.
- **\`.gif\`** 🎞️ — GIF image files, popular for simple animations and web graphics, limited to 256 colors.
- **\`.bmp\`** 🖼️ — BMP files, uncompressed and typically large, used for storing high-quality images in older systems.
> **Object Type Selection:** Images.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
`;
  }

  if (objectType === "all-videos") {
    return `
# Welcome to your Markdown Media Manager. <!-- {"collapsed":true} -->
Here you can find the List of Videos in \`${listFormat}\` format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.mp4\` 🎥** — Video file formats commonly used for storing digital video. MP4 is widely supported across platforms.
- **\`.mov\` 🎥** — MOV is primarily used by Apple's QuickTime.
- **\`.mpg\` 🎞️** — A standard format for video compression and distribution, particularly for DVDs and digital broadcasting.
- **\`.webm\` 🎬** — An open-source, royalty-free format designed for delivering high-quality video through web browsers.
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

/**
 * Builds the collapsible Markdown section header for a single note in Lists!.
 * @param {{ name: string, uuid: string, tags: Array<string>, created?: number, updated?: number }} note
 * @returns {string}
 */
export function buildNoteSectionHeader(note) {
  return (
    `## Note: [${safeNoteTitle(note.name)}](https://www.amplenote.com/notes/${note.uuid}) <!-- {"collapsed":true} -->\n` +
    `\n<mark>Tags:</mark> ${safeTags(note.tags)}\n` +
    `\n<mark>Created:</mark> ${formatDateTime(note.created)}\n` +
    `\n<mark>Updated:</mark> ${formatDateTime(note.updated)}\n` +
    `\n${HORIZONTAL_LINE}\n`
  );
}
