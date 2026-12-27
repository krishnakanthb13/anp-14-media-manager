import {
  AMPLENOTE_IMAGES_PREFIX,
  LINK_REGEX,
  VIDEO_REGEX,
} from "../constants.js";

/**
 * Splits images into Amplenote-hosted and externally-hosted arrays.
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {{ ampleNoteImages: Array<{ src: string }>, nonAmpleNoteImages: Array<{ src: string }> }}
 */
export function splitImagesByHost(imagesAPI) {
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

/**
 * Extracts Amplenote-hosted video links from note markdown.
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string }>}
 */
export function extractVideos(markdown) {
  return [...markdown.matchAll(VIDEO_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split(".").pop(),
  }));
}

/**
 * Extracts external (non-Amplenote, non-attachment) links from note markdown.
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string }>}
 */
export function extractExternalLinks(markdown) {
  return [...markdown.matchAll(LINK_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
  }));
}

/**
 * Extracts external links formatted for download exports.
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string | null, type: string }>}
 */
export function extractDownloadLinks(markdown) {
  return [...markdown.matchAll(LINK_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split("/").pop() || null,
    type: "Link",
  }));
}

/**
 * Groups attachments by supported file extension in a single pass.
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

/**
 * Groups images by common extension in a single pass.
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

/**
 * Groups extracted videos by format in a single pass.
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

  for (const video of videos) {
    if (Object.prototype.hasOwnProperty.call(counts, video.format)) {
      counts[video.format].push(video);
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
  return attachmentsAPI.map((link) => ({
    name: link.name,
    url: `attachment://${link.uuid}`,
    format: link.name.split(".").pop(),
    type: "Attachment",
  }));
}

/**
 * Maps image API objects to normalized download item records.
 * @param {Array<{ src: string }>} imagesAPI
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapImageItems(imagesAPI) {
  return imagesAPI.map((link) => ({
    name: link.src.split("/").pop(),
    url: link.src,
    format: link.src.split(".").pop(),
    type: "Image",
  }));
}

/**
 * Extracts Amplenote video links formatted for download exports.
 * @param {string} markdown
 * @returns {Array<{ name: string, url: string, format: string, type: string }>}
 */
export function mapVideoItems(markdown) {
  return [...markdown.matchAll(VIDEO_REGEX)].map((match) => ({
    name: match[1],
    url: match[2],
    format: match[2].split(".").pop(),
    type: "Video",
  }));
}
