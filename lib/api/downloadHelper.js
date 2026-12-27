export const CORS_PROXY_URL = "https://plugins.amplenote.com/cors-proxy";
export const CORS_PROXY_HOSTS = new Set([
  "images.amplenote.com",
  "images-dev.amplenote.com",
  "www.amplenote.com",
  "public.amplenote.com",
  "ample-attachments.s3.us-west-2.amazonaws.com",
  "ample-attachments-dev.s3.us-west-2.amazonaws.com",
]);

/**
 * Wraps allowlisted Amplenote hosts with Amplenote's official CORS proxy.
 * @param {string} rawUrl
 * @returns {string}
 */
export function buildProxiedFetchUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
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

/**
 * Replaces filesystem-unsafe characters in a download filename.
 * @param {string} name
 * @param {string} [fallback="media"]
 * @returns {string}
 */
export function sanitizeDownloadFilename(name, fallback = "media") {
  const cleaned = String(name || "")
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
    .trim();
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
  URL.revokeObjectURL(objectURL);
}

/**
 * Triggers a browser download for an attachment URL via a temporary anchor element.
 * @param {string} attachmentURL
 * @returns {void}
 */
export function triggerAttachmentDownload(attachmentURL) {
  const a = document.createElement("a");
  a.href = attachmentURL;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
