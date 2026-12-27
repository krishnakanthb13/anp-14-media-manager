const pad2 = (value) => String(value).padStart(2, "0");

/**
 * Returns the current local date and time as padded YYYYMMDD (under the
 * legacy `YYMMDD` key) and HHMMSS strings.
 * @returns {{ YYMMDD: string, HHMMSS: string }}
 */
export function getCurrentDateTime() {
  const now = new Date();
  const YYMMDD =
    String(now.getFullYear()) +
    pad2(now.getMonth() + 1) +
    pad2(now.getDate());
  const HHMMSS =
    pad2(now.getHours()) + pad2(now.getMinutes()) + pad2(now.getSeconds());

  return { YYMMDD, HHMMSS };
}

/**
 * Formats a date/time value using the user's locale.
 * Accepts Date objects, epoch milliseconds, or parseable date strings (e.g. ISO 8601).
 * Returns an empty string for missing or unparseable values.
 * @param {string | number | Date | null | undefined} dateTimeStr
 * @returns {string}
 */
export function formatDateTime(dateTimeStr) {
  if (dateTimeStr === null || dateTimeStr === undefined || dateTimeStr === "") {
    return "";
  }
  const date =
    dateTimeStr instanceof Date ? dateTimeStr : new Date(dateTimeStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}
