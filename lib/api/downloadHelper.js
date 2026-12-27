/**
 * Triggers a browser download for a generated text file and releases the Blob URL.
 * @param {string} resultText
 * @param {string} filename
 * @param {{ YYMMDD: string, HHMMSS: string }} timestamp
 * @returns {void}
 */
export function downloadTextFile(resultText, filename, timestamp) {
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
