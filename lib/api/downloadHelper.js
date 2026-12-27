import { CORS_PROXY_HOSTS, CORS_PROXY_URL } from "../constants.js";

export { CORS_PROXY_URL, CORS_PROXY_HOSTS };

const WINDOWS_RESERVED_NAME = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
const MAX_FILENAME_LENGTH = 200;

/**
 * Wraps allowlisted Amplenote hosts with Amplenote's official CORS proxy.
 * Rejects credentials, non-default ports, and non-https URLs.
 * @param {string} rawUrl
 * @returns {string}
 */
export function buildProxiedFetchUrl(rawUrl) {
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
    if (code <= 0x1f || /[<>:"/\\|?*]/.test(ch)) {
      out += "_";
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Replaces filesystem-unsafe characters in a download filename, strips
 * traversal/trailing dots, handles Windows reserved names, and caps length.
 * @param {string} name
 * @param {string} [fallback="media"]
 * @returns {string}
 */
export function sanitizeDownloadFilename(name, fallback = "media") {
  let cleaned = stripUnsafeFilenameChars(name)
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+/, "")
    .trim()
    .replace(/[. ]+$/g, "");

  if (!cleaned) cleaned = fallback;
  if (WINDOWS_RESERVED_NAME.test(cleaned)) {
    cleaned = "_" + cleaned;
  }
  if (cleaned.length > MAX_FILENAME_LENGTH) {
    const dot = cleaned.lastIndexOf(".");
    const extension =
      dot > 0 && cleaned.length - dot <= 16 ? cleaned.slice(dot) : "";
    cleaned =
      cleaned.slice(0, MAX_FILENAME_LENGTH - extension.length) + extension;
  }
  cleaned = cleaned.replace(/[. ]+$/g, "");
  return cleaned || fallback;
}

/**
 * Fetches a media URL (through Amplenote's CORS proxy when allowlisted) and saves it
 * via `app.saveFile` when supported by the host client.
 * @param {object} app
 * @param {string} targetUrl
 * @param {string} filename
 * @returns {Promise<{ ok: boolean, filename?: string, size?: number, method?: string, reason?: string, fallbackUrl?: string }>}
 */
export async function saveRemoteUrlViaHost(app, targetUrl, filename) {
  const safeName = sanitizeDownloadFilename(filename, "media");
  const fetchUrl = buildProxiedFetchUrl(targetUrl);
  if (!fetchUrl) {
    return { ok: false, reason: "Invalid or unsupported media URL." };
  }

  if (typeof app?.saveFile !== "function") {
    return {
      ok: false,
      reason: "app.saveFile API is unavailable in this Amplenote client.",
      fallbackUrl: fetchUrl,
    };
  }

  const response = await fetch(fetchUrl);
  if (!response.ok) {
    return {
      ok: false,
      reason: `Download failed with HTTP ${response.status}`,
    };
  }

  const blob = await response.blob();
  await app.saveFile(blob, safeName);
  return {
    ok: true,
    filename: safeName,
    size: typeof blob.size === "number" ? blob.size : 0,
    method: "saveFile",
  };
}

/**
 * Triggers a download for a generated text file using `app.saveFile` when available,
 * falling back to a temporary Blob URL anchor element.
 * @param {string} resultText
 * @param {string} filename
 * @param {{ YYMMDD: string, HHMMSS: string }} timestamp
 * @param {object} [app]
 * @returns {Promise<void>}
 */
export async function downloadTextFile(resultText, filename, timestamp, app) {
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
      // ignore revoke failures
    }
  }, 1500);
}

/**
 * Triggers a browser download for an attachment URL via a temporary anchor element.
 * @param {string} attachmentURL
 * @returns {void}
 */
export function triggerAttachmentDownload(attachmentURL) {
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
