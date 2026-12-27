(() => {
// anp-14-media-manager/lib/constants.js
var AMPLENOTE_IMAGES_PREFIX = "https://images.amplenote.com/";
var ATTACHMENT_HELP_URL = "https://www.amplenote.com/help/attachments#How_can_I_open_the_Manage_Files_view%2C_to_manage_my_attachments%3F";
var VIDEO_REGEX = /!\[([^\]]+)\]\((https:\/\/images\.amplenote\.com\/.*?\.(mp4|mov|mpg|webm))\)/g;
var LINK_REGEX = /\[([^\]]+)\]\((?!attachment:\/\/)(?!https:\/\/images\.amplenote\.com\/)(?!https:\/\/www\.amplenote\.com\/notes\/)(.*?)\)/g;
var UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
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
  { type: "PDF", ext: ".pdf" }
];
var IMAGE_FILE_TYPES = [
  { type: "JPG", ext: ".jpg" },
  { type: "JPEG", ext: ".jpeg" },
  { type: "PNG", ext: ".png" },
  { type: "GIF", ext: ".gif" },
  { type: "BMP", ext: ".bmp" }
];
var VIDEO_FILE_TYPES = [
  { type: "MP4", ext: ".mp4" },
  { type: "MOV", ext: ".mov" },
  { type: "MPG", ext: ".mpg" },
  { type: "WEBM", ext: ".webm" }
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
          { label: "Advanced - Videos", value: "amplenote-videos" }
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
function getCurrentDateTime() {
  const now = /* @__PURE__ */ new Date();
  const YYMMDD = now.toLocaleDateString("en-GB").split("/").reverse().join("");
  const HHMMSS = now.toLocaleTimeString("en-GB", { hour12: false }).replace(/:/g, "");
  return { YYMMDD, HHMMSS };
}
function formatDateTime(dateTimeStr) {
  const date = new Date(dateTimeStr);
  return date.toLocaleString();
}

// anp-14-media-manager/lib/utils/mediaExtractors.js
function splitImagesByHost(imagesAPI) {
  const ampleNoteImages = [];
  const nonAmpleNoteImages = [];
  for (const image of imagesAPI) {
    if (image.src.startsWith(AMPLENOTE_IMAGES_PREFIX)) {
      ampleNoteImages.push(image);
    } else {
      nonAmpleNoteImages.push(image);
    }
  }
  return { ampleNoteImages, nonAmpleNoteImages };
}
function extractVideos(markdown) {
  return [...markdown.matchAll(VIDEO_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split(".").pop()
  }));
}
function extractExternalLinks(markdown) {
  return [...markdown.matchAll(LINK_REGEX)].map((match) => ({
    name: match[1],
    url: match[2]
  }));
}
function extractDownloadLinks(markdown) {
  return [...markdown.matchAll(LINK_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split("/").pop() || null,
    type: "Link"
  }));
}
function countAttachmentsByExtension(attachmentsAPI) {
  const counts = {
    xlsx: [],
    xls: [],
    docx: [],
    doc: [],
    pptx: [],
    ppt: [],
    pdf: []
  };
  for (const attachment of attachmentsAPI) {
    const { name } = attachment;
    if (name.endsWith(".xlsx")) counts.xlsx.push(attachment);
    else if (name.endsWith(".xls")) counts.xls.push(attachment);
    else if (name.endsWith(".docx")) counts.docx.push(attachment);
    else if (name.endsWith(".doc")) counts.doc.push(attachment);
    else if (name.endsWith(".pptx")) counts.pptx.push(attachment);
    else if (name.endsWith(".ppt")) counts.ppt.push(attachment);
    else if (name.endsWith(".pdf")) counts.pdf.push(attachment);
  }
  return counts;
}
function countImagesByExtension(imagesAPI) {
  const counts = {
    jpg: [],
    png: [],
    gif: [],
    bmp: [],
    others: []
  };
  for (const image of imagesAPI) {
    const { src } = image;
    if (src.endsWith(".jpg") || src.endsWith(".jpeg")) counts.jpg.push(image);
    else if (src.endsWith(".png")) counts.png.push(image);
    else if (src.endsWith(".gif")) counts.gif.push(image);
    else if (src.endsWith(".bmp")) counts.bmp.push(image);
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
  for (const video of videos) {
    if (Object.prototype.hasOwnProperty.call(counts, video.format)) {
      counts[video.format].push(video);
    }
  }
  return counts;
}
function mapAttachmentItems(attachmentsAPI) {
  return attachmentsAPI.map((link) => ({
    name: link.name,
    url: `attachment://${link.uuid}`,
    format: link.name.split(".").pop(),
    type: "Attachment"
  }));
}
function mapImageItems(imagesAPI) {
  return imagesAPI.map((link) => ({
    name: link.src.split("/").pop(),
    url: link.src,
    format: link.src.split(".").pop(),
    type: "Image"
  }));
}
function mapVideoItems(markdown) {
  return [...markdown.matchAll(VIDEO_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split(".").pop(),
    type: "Video"
  }));
}

// anp-14-media-manager/lib/utils/formatters.js
function convertBrackets(inputString) {
  return inputString.replace(/]\n\[/g, ",");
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
function formatDownloadEntries(items, note, dwFormat, objectType) {
  if (items.length === 0) return "";
  if (dwFormat === "download_md") {
    const rows = items.map(
      (link) => `|${note.name}|${note.uuid}|${note.tags}|${link.name}|${link.url}|${link.format}|${link.type}|${objectType}|`
    ).join("\n");
    return `${rows}
`;
  }
  if (dwFormat === "download_csv") {
    const rows = items.map(
      (link) => [
        note.name,
        note.uuid,
        note.tags,
        link.name,
        link.url,
        link.format,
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
Note Name: ${note.name},
Note UUID: ${note.uuid},
Note Tags: ${note.tags},
Link Name: ${link.name},
Link URL: ${link.url},
Link Format: ${link.format},
Link Type: ${link.type},
Object Type: ${objectType}
`
    ).join("\n");
    return `${rows}
`;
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
      objectType
    }));
    return `${JSON.stringify(jsonLinks, null, 2)}
`;
  }
  return "";
}

// anp-14-media-manager/lib/ui/reportTemplates.js
var dashOrCount = (count) => count === 0 ? " - " : count;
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
  return `| [${note.name || "Untitled Note"}](https://www.amplenote.com/notes/${note.uuid}) | ${note.tags} | ${dashOrCount(counts.attachments)} | ${dashOrCount(counts.images)} | ${dashOrCount(counts.ampleNoteImages)} | ${dashOrCount(counts.nonAmpleNoteImages)} | ${dashOrCount(counts.videos)} | ${dashOrCount(counts.links)} |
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
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`.xlsx\` \u{1F7E9} | \`.xls\` \u{1F7E9} | \`.docx\` \u{1F7E6} | \`.doc\` \u{1F7E6} | \`.pptx\` \u{1F7E7} | \`.ppt\` \u{1F7E7} | \`.pdf\` \u{1F7E0} |
|---------|---------|----------|---------|----------|--------|----------|---------|---------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildAttachmentsReportRow(note, counts) {
  return `| [${note.name || "Untitled Note"}](https://www.amplenote.com/notes/${note.uuid}) | ${note.tags} | ${dashOrCount(counts.xlsx.length)} | ${dashOrCount(counts.xls.length)} | ${dashOrCount(counts.docx.length)} | ${dashOrCount(counts.doc.length)} | ${dashOrCount(counts.pptx.length)} | ${dashOrCount(counts.ppt.length)} | ${dashOrCount(counts.pdf.length)} |
`;
}
function buildAttachmentsReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
}
function buildImagesReportHeader(tagNamesAnd, tagNamesOr) {
  return `
# Welcome to your Markdown Media Manager: Report (Advanced - Images). <!-- {"collapsed":true} -->
Here you can find the count of most common Image extensions in Table format. For the selected tags: (AND:\`${tagNamesAnd}\`; OR: \`${tagNamesOr}\`) of:
- **\`.jpg\`** \u{1F5BC}\uFE0F | **\`.jpeg\`** \u{1F5BC}\uFE0F \u2014 JPEG image files, commonly used for photographs and web images, providing good compression with decent quality.
- **\`.png\`** \u{1F5BC}\uFE0F \u2014 PNG image files, often used for web graphics and images requiring transparency, with lossless compression.
- **\`.gif\`** \u{1F39E}\uFE0F \u2014 GIF image files, popular for simple animations and web graphics, limited to 256 colors.
- **\`.bmp\`** \u{1F5BC}\uFE0F \u2014 BMP files, uncompressed and typically large, used for storing high-quality images in older systems.
> **Note:** More details on built-in Attachment Manager (For a Particular Note): [Link](${ATTACHMENT_HELP_URL}) 
${HORIZONTAL_LINE}
| \`Note\` \u{1F517} | \`Tags\` \u{1F3F7}\uFE0F | \`.jpg/.jpeg\` \u{1F5BC}\uFE0F | \`.png\` \u{1F5BC}\uFE0F | \`.gif\` \u{1F39E}\uFE0F | \`.bmp\` \u{1F5BC}\uFE0F | \`Others\` \u{1F5BC}\uFE0F |
|---------|---------|------------|------|------|------|--------|
|| **Total Sum** |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)|
`;
}
function buildImagesReportRow(note, counts) {
  return `| [${note.name || "Untitled Note"}](https://www.amplenote.com/notes/${note.uuid}) | ${note.tags} | ${dashOrCount(counts.jpg.length)} | ${dashOrCount(counts.png.length)} | ${dashOrCount(counts.gif.length)} | ${dashOrCount(counts.bmp.length)} | ${dashOrCount(counts.others.length)} |
`;
}
function buildImagesReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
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
  return `| [${note.name || "Untitled Note"}](https://www.amplenote.com/notes/${note.uuid}) | ${note.tags} | ${dashOrCount(counts.mp4.length)} | ${dashOrCount(counts.mov.length)} | ${dashOrCount(counts.mpg.length)} | ${dashOrCount(counts.webm.length)} |
`;
}
function buildVideosReportFooter() {
  return "|| **Total Sum** |=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n";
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
  return `## Note: [${note.name || "Untitled Note"}](https://www.amplenote.com/notes/${note.uuid}) <!-- {"collapsed":true} -->

<mark>Tags:</mark> ${note.tags}

<mark>Created:</mark> ${formatDateTime(note.created)}

<mark>Updated:</mark> ${formatDateTime(note.updated)}

${HORIZONTAL_LINE}
`;
}

// anp-14-media-manager/lib/api/notesApi.js
function assertUUID(uuid, label = "noteUUID") {
  if (!uuid || typeof uuid !== "string") {
    throw new Error(`Invalid ${label}: expected a non-empty string.`);
  }
}
async function fetchFilteredNotes(app, tagNamesOr, tagNamesAnd) {
  const tagsArray = tagNamesOr ? tagNamesOr.split(",").map((tag) => tag.trim()).filter(Boolean) : [];
  let filteredNotes = [];
  try {
    if (tagsArray.length > 0 || tagNamesAnd) {
      if (tagsArray.length > 0) {
        for (const tag of tagsArray) {
          const notesByTag = await app.filterNotes({ tag });
          filteredNotes.push(...notesByTag);
        }
      }
      if (tagNamesAnd) {
        const notesByGroup = await app.filterNotes({ tag: tagNamesAnd });
        filteredNotes.push(...notesByGroup);
      }
    } else {
      const notesByGroup = await app.filterNotes({ group: "^vault" });
      filteredNotes.push(...notesByGroup);
    }
  } catch (err) {
    console.error("Failed to filter notes:", err);
    throw err;
  }
  const uniqueNotesByUUID = /* @__PURE__ */ new Map();
  for (const note of filteredNotes) {
    if (note?.uuid && !uniqueNotesByUUID.has(note.uuid)) {
      uniqueNotesByUUID.set(note.uuid, note);
    }
  }
  const uniqueNotes = [...uniqueNotesByUUID.values()];
  uniqueNotes.sort((a, b) => {
    const nameA = (a.name || "").toUpperCase();
    const nameB = (b.name || "").toUpperCase();
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });
  return uniqueNotes;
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
    await app.navigate(`https://www.amplenote.com/notes/${noteUUID}`);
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
    return await app.getNoteAttachments({ uuid });
  } catch (err) {
    console.error(`Failed to get attachments for note ${uuid}:`, err);
    throw err;
  }
}
async function getNoteImagesByUUID(app, uuid) {
  assertUUID(uuid);
  try {
    return await app.getNoteImages({ uuid });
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

// anp-14-media-manager/lib/api/auditApi.js
async function logAuditEntry(app, auditReport) {
  try {
    let auditNoteUUID = await app.settings[AUDIT_SETTING_KEY];
    if (!auditNoteUUID) {
      auditNoteUUID = await app.createNote(AUDIT_NOTE_NAME, REPORT_TAG);
      await app.setSetting(AUDIT_SETTING_KEY, auditNoteUUID);
    }
    await app.insertNoteContent({ uuid: auditNoteUUID }, auditReport);
  } catch (err) {
    console.error("Failed to write Media Manager audit log:", err);
  }
}

// anp-14-media-manager/lib/api/downloadHelper.js
function downloadTextFile(resultText, filename, timestamp) {
  const { YYMMDD, HHMMSS } = timestamp;
  const blob = new Blob([resultText], { type: "text/plain;charset=utf-8" });
  const objectURL = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectURL;
  link.download = `${YYMMDD}_${HHMMSS}_${filename}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectURL);
}
function triggerAttachmentDownload(attachmentURL) {
  const a = document.createElement("a");
  a.href = attachmentURL;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// anp-14-media-manager/lib/features/report.js
async function runReport(app) {
  const result = await app.prompt(
    REPORT_PROMPT_CONFIG.title,
    REPORT_PROMPT_CONFIG.options
  );
  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }
  const [tagNamesOr, tagNamesAnd, objectType] = result;
  if (!objectType) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  const notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  const reportParts = [];
  if (objectType === "basic") {
    reportParts.push(buildBasicReportHeader(tagNamesAnd, tagNamesOr));
    for (const note of notes) {
      try {
        const [markdown, attachmentsAPI, imagesAPI] = await Promise.all([
          getNoteContentByUUID(app, note.uuid),
          getNoteAttachmentsByUUID(app, note.uuid),
          getNoteImagesByUUID(app, note.uuid)
        ]);
        const { ampleNoteImages, nonAmpleNoteImages } = splitImagesByHost(imagesAPI);
        const ampleNoteVideos = extractVideos(markdown);
        const links = extractExternalLinks(markdown);
        if (attachmentsAPI.length > 0 || imagesAPI.length > 0 || ampleNoteImages.length > 0 || nonAmpleNoteImages.length > 0 || ampleNoteVideos.length > 0 || links.length > 0) {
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
    for (const note of notes) {
      try {
        const attachmentsAPI = await getNoteAttachmentsByUUID(app, note.uuid);
        const counts = countAttachmentsByExtension(attachmentsAPI);
        if (counts.xlsx.length > 0 || counts.xls.length > 0 || counts.docx.length > 0 || counts.doc.length > 0 || counts.pptx.length > 0 || counts.ppt.length > 0 || counts.pdf.length > 0) {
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
    for (const note of notes) {
      try {
        const imagesAPI = await getNoteImagesByUUID(app, note.uuid);
        const counts = countImagesByExtension(imagesAPI);
        if (counts.jpg.length > 0 || counts.png.length > 0 || counts.gif.length > 0 || counts.bmp.length > 0 || counts.others.length > 0) {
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
    for (const note of notes) {
      try {
        const markdown = await getNoteContentByUUID(app, note.uuid);
        const ampleNoteVideos = extractVideos(markdown);
        const counts = countVideosByFormat(ampleNoteVideos);
        if (counts.mp4.length > 0 || counts.mov.length > 0 || counts.mpg.length > 0 || counts.webm.length > 0) {
          reportParts.push(buildVideosReportRow(note, counts));
        }
      } catch (err) {
        console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
      }
    }
    reportParts.push(buildVideosReportFooter());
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
  const auditReport = `
- **Media Manager Option:** Report!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
  await navigateToNote(app, noteUUID);
}

// anp-14-media-manager/lib/features/lists.js
async function runLists(app) {
  const result = await app.prompt(
    LIST_PROMPT_CONFIG.title,
    LIST_PROMPT_CONFIG.options
  );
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
  const notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  const reportParts = [
    buildListHeader(objectType, listFormat, tagNamesAnd, tagNamesOr)
  ];
  if (objectType === "all-attachments") {
    for (const note of notes) {
      try {
        const attachmentsAPI = await getNoteAttachmentsByUUID(app, note.uuid);
        if (attachmentsAPI.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));
          ATTACHMENT_FILE_TYPES.forEach(({ type, ext }) => {
            const filteredAttachments = attachmentsAPI.filter(
              (attachment) => attachment.name.endsWith(ext)
            );
            if (filteredAttachments.length > 0) {
              const clickableLinks = filteredAttachments.map((link) => `[${link.name}](${link.uuid})`).join("\n");
              reportParts.push(`### File Type: ${type}

${clickableLinks}
`);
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
        const imagesAPI = await getNoteImagesByUUID(app, note.uuid);
        if (imagesAPI.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));
          IMAGE_FILE_TYPES.forEach(({ type, ext }) => {
            const filteredAttachments = imagesAPI.filter(
              (attachment) => attachment.src.endsWith(ext)
            );
            if (filteredAttachments.length > 0) {
              const clickableLinks = filteredAttachments.map((link) => `[${link.src.split("/").pop()}](${link.src})`).join("\n");
              reportParts.push(`### File Type: ${type}

${clickableLinks}
`);
            }
          });
          const otherAttachments = imagesAPI.filter(
            (attachment) => !IMAGE_FILE_TYPES.some(({ ext }) => attachment.src.endsWith(ext))
          );
          if (otherAttachments.length > 0) {
            const clickableLinks = otherAttachments.map((link) => `[${link.src.split("/").pop()}](${link.src})`).join("\n");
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
        const markdown = await getNoteContentByUUID(app, note.uuid);
        const ampleNoteVideos = extractVideos(markdown);
        if (ampleNoteVideos.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));
          VIDEO_FILE_TYPES.forEach(({ type, ext }) => {
            const filteredAttachments = ampleNoteVideos.filter(
              (attachment) => attachment.url.endsWith(ext)
            );
            if (filteredAttachments.length > 0) {
              const clickableLinks = filteredAttachments.map((link) => `[${link.name}](${link.url})`).join("\n");
              reportParts.push(`### File Type: ${type}

${clickableLinks}
`);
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
  if (objectType === "all-links") {
    for (const note of notes) {
      try {
        const markdown = await getNoteContentByUUID(app, note.uuid);
        const links = extractExternalLinks(markdown);
        if (links.length > 0) {
          reportParts.push(buildNoteSectionHeader(note));
          const clickableLinks = links.map((link) => `[${link.name}](${link.url})`).join("\n");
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
  const auditReport = `
- **Media Manager Option:** Lists!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; **Note:** [${newNoteName}](https://www.amplenote.com/notes/${noteUUID}), **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
  await navigateToNote(app, noteUUID);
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
  <title>Note Links</title>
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

  <h1>Notes and Links</h1>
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
			noteTags: item.noteTags,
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
		noteTags.textContent = \`Tags: \${note.noteTags.join(', ')}\`;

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
async function runDownload(app) {
  const result = await app.prompt(
    DOWNLOAD_PROMPT_CONFIG.title,
    DOWNLOAD_PROMPT_CONFIG.options
  );
  if (!result) {
    app.alert(CANCEL_MESSAGE);
    return;
  }
  const [tagNamesOr, tagNamesAnd, objectType, dwFormat] = result;
  if (!objectType || !dwFormat) {
    app.alert(MISSING_SELECTION_MESSAGE);
    return;
  }
  const notes = await fetchFilteredNotes(app, tagNamesOr, tagNamesAnd);
  const header = getDownloadHeader(dwFormat);
  const outputParts = header ? [header] : [];
  const needsAttachments = objectType === "all-attachments" || objectType === "everything";
  const needsImages = objectType === "all-images" || objectType === "everything";
  const needsVideos = objectType === "all-videos" || objectType === "everything";
  const needsLinks = objectType === "all-links" || objectType === "everything";
  const needsMarkdown = needsVideos || needsLinks;
  for (const note of notes) {
    try {
      const noteUUID = note.uuid;
      const [markdown, attachmentsAPI, imagesAPI] = await Promise.all([
        needsMarkdown ? getNoteContentByUUID(app, noteUUID) : null,
        needsAttachments ? getNoteAttachmentsByUUID(app, noteUUID) : null,
        needsImages ? getNoteImagesByUUID(app, noteUUID) : null
      ]);
      let items = [];
      if (attachmentsAPI) {
        items = items.concat(mapAttachmentItems(attachmentsAPI));
      }
      if (imagesAPI) {
        items = items.concat(mapImageItems(imagesAPI));
      }
      if (needsVideos && markdown) {
        items = items.concat(mapVideoItems(markdown));
      }
      if (needsLinks && markdown) {
        items = items.concat(extractDownloadLinks(markdown));
      }
      const formatted = formatDownloadEntries(
        items,
        note,
        dwFormat,
        objectType
      );
      if (formatted) {
        outputParts.push(formatted);
      }
    } catch (err) {
      console.warn(`Error processing note ${note.uuid}. Skipping.`, err);
    }
  }
  const outputContent = outputParts.join("");
  const timestamp = getCurrentDateTime();
  const { YYMMDD, HHMMSS } = timestamp;
  if (dwFormat === "download_md" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_MD.md", timestamp);
  } else if (dwFormat === "download_csv" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_CSV.csv", timestamp);
  } else if (dwFormat === "download_txt" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_TXT.txt", timestamp);
  } else if (dwFormat === "download_json" && outputContent.length > 0) {
    downloadTextFile(outputContent, "Media_Manager_JSON.json", timestamp);
  } else if (dwFormat === "download_html" && outputContent.length > 0) {
    downloadTextFile(
      buildHtmlExport(outputContent),
      "Media_Manager_HTML.html",
      timestamp
    );
  }
  const auditReport = `
- **Media Manager Option:** Download!, **Inputs:** [Tags(OR): ${tagNamesOr}; Tags(AND): ${tagNamesAnd}; Object Type: ${objectType}; Download Format: ${dwFormat}; **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
}

// anp-14-media-manager/lib/features/linkDownload.js
async function runLinkDownload(app, link) {
  const href = link?.href;
  if (href && UUID_REGEX.test(href)) {
    try {
      const attachmentURL = await getAttachmentURLByUUID(app, href);
      triggerAttachmentDownload(attachmentURL);
      await app.alert("Your file has been downloaded.");
    } catch (err) {
      console.error(`Failed to download attachment ${href}:`, err);
      await app.alert("Unable to download this attachment.");
    }
  } else {
    await app.alert("Link doesn't have any valid UUID attachments pattern");
  }
  const { YYMMDD, HHMMSS } = getCurrentDateTime();
  const auditReport = `
- **Media Manager Option:** File Download!. Link Details: \`attachment://${href ?? ""}\`, **At:** ${YYMMDD}_${HHMMSS}.

`;
  await logAuditEntry(app, auditReport);
}

// anp-14-media-manager/media-manager.js
var plugin = {
  appOption: {
    "Report!": runReport,
    "Lists!": runLists,
    "Download!": runDownload
  },
  linkOption: {
    Download: runLinkDownload
  }
};
var media_manager_default = plugin;


return media_manager_default;
})()