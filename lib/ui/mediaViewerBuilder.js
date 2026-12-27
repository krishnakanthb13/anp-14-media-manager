import {
  CACHE_KEYS,
  CORS_PROXY_HOSTS,
  CORS_PROXY_URL,
  THEMES,
} from "../constants.js";

/**
 * Safely escape JSON string for inline embedding inside a <script> tag.
 * @param {string} raw
 * @returns {string}
 */
function escapeJsonForScript(raw) {
  return String(raw)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Escape HTML special characters for safe interpolation in static markup.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Build the self-contained, zero-CDN interactive Media Manager Viewer HTML document.
 * Used by Full Screen Viewer (`renderEmbed`) and standalone HTML exports.
 *
 * @param {string|Array} jsonOrItems
 * @param {object} [options={}]
 * @returns {string}
 */
export function buildMediaViewerHtml(jsonOrItems, options = {}) {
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
    cacheDegraded = false,
  } = options;

  const rawJson =
    typeof jsonOrItems === "string"
      ? jsonOrItems
      : JSON.stringify(Array.isArray(jsonOrItems) ? jsonOrItems : []);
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
        tagNamesAnd: String(scope?.tagNamesAnd || ""),
      },
      cacheDegraded: Boolean(cacheDegraded),
      themeKey: CACHE_KEYS.THEME,
      prefsKey: CACHE_KEYS.PREFS,
      corsProxyUrl: CORS_PROXY_URL,
      corsProxyHosts: [...CORS_PROXY_HOSTS],
    })
  );
  const safeTitle = escapeHtml(title);
  const scriptClose = "<" + "/script>";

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
    <button class="btn" id="btn-theme" title="Cycle theme (Shortcut: T)">🌌 Midnight Slate</button>
    <button class="btn" id="btn-help" title="About &amp; Shortcuts (Shortcut: ?)" aria-label="About and shortcuts">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg>
    </button>
  </header>

  <div class="search-bar" id="search-bar">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" style="opacity:0.7;"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
    <input class="search-input" id="search-input" type="search" placeholder="Search file names, note titles, tags, formats, URLs… (Esc to close)" aria-label="Search media">
    <button class="btn" id="btn-search-close" title="Clear or close search (Esc)">✕</button>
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
          <button class="btn" id="btn-clear-tags" title="Clear selected tags" style="padding:4px 6px;">✕</button>
        </div>
      </div>
      <div class="tag-tree" id="tag-tree" role="tree" aria-label="Tag filter tree"></div>
    </aside>

    <main class="main-pane">
      <section class="viewer-top" id="viewer-top">
        <div class="viewer-stage" id="viewer-stage">
          <div class="viewer-placeholder">
            <div class="viewer-placeholder-icon">📁</div>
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
      <span class="modal-title">Media Manager — Guide &amp; Shortcuts</span>
      <button class="btn" id="btn-help-close" title="Close (Esc)">✕</button>
    </div>
    <div>
      <div class="modal-section-title">Keyboard Shortcuts</div>
      <div class="shortcut-grid">
        <div class="shortcut-row"><span>Open / focus search</span><span><kbd>/</kbd> or <kbd>Ctrl+F</kbd></span></div>
        <div class="shortcut-row"><span>Clear / close search or modal</span><kbd>Esc</kbd></div>
        <div class="shortcut-row"><span>Cycle 8 themes</span><kbd>T</kbd></div>
        <div class="shortcut-row"><span>Previous / next media pill</span><span><kbd>←</kbd> <kbd>→</kbd></span></div>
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
        <span id="status-title-text">Loading Media…</span>
      </span>
      <button class="btn" id="btn-status-x" title="Close (Esc)" disabled>✕</button>
    </div>
    <p class="status-message" id="status-message-text">Scanning your Amplenote notes for attachments, images, videos, and links…</p>
    <div class="status-meta" id="status-meta" style="display:none;"></div>
    <div class="status-actions">
      <button class="btn" id="btn-status-close" disabled>Please wait…</button>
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
    closeBtn.textContent = "Please wait…";
  } else if (mode === "done") {
    iconWrap.classList.add("is-done");
    iconWrap.textContent = "✓";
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
  if (isAudioItem(item)) return "🎵";
  const t = String(type || "").toLowerCase();
  if (t === "attachment") return "📎";
  if (t === "image") return "🖼️";
  if (t === "video") return "🎬";
  if (t === "audio") return "🎵";
  return "🔗";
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
    showToast("Downloading " + label + "…");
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
    caret.textContent = hasChildren ? (isExpanded ? "▾" : "▸") : "";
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
    ? (state.mediaType === "all" ? "Filter: YouTube" : filterLabel + " • YouTube")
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
  pill.title = item.name + " (" + item.type + " — " + item.noteName + ")";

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
  const loading = buildPlaceholderCard(item, "Loading " + kind.toUpperCase() + " preview…");
  stage.replaceChildren(loading);

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  activePreviewAbort = controller;

  try {
    const signedUrl = await resolveItemUrl(item);
    if (token !== activePreviewToken) return;
    if (!signedUrl) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview unavailable outside Amplenote embed — click Download to save"));
      return;
    }
    if (!isTrustedProxyUrl(signedUrl)) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview unavailable for untrusted host — click Download to save"));
      return;
    }

    const fetchUrl = buildProxyFetchUrl(signedUrl);
    if (!fetchUrl) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview unavailable — click Download to save"));
      return;
    }

    const resp = await fetch(fetchUrl, controller ? { signal: controller.signal } : undefined);
    if (token !== activePreviewToken) return;
    if (!resp.ok) {
      stage.replaceChildren(buildPlaceholderCard(item, "Preview failed (HTTP " + resp.status + ") — click Download to save"));
      return;
    }

    const lenHeader = Number((resp.headers && typeof resp.headers.get === "function" && resp.headers.get("content-length")) || 0);
    const maxBytes = kind === "text" ? MAX_TEXT_PREVIEW_BYTES : MAX_PREVIEW_BYTES;
    if (lenHeader > maxBytes) {
      stage.replaceChildren(buildPlaceholderCard(item, "File too large for inline preview (" + formatBytes(lenHeader) + ") — click Download to save"));
      return;
    }

    if (kind === "text") {
      const read = await readResponseLimited(resp, MAX_TEXT_PREVIEW_BYTES);
      if (token !== activePreviewToken) return;
      if (read.tooLarge) {
        stage.replaceChildren(buildPlaceholderCard(item, "Text file too large for inline preview — click Download to save"));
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
      stage.replaceChildren(buildPlaceholderCard(item, "File too large for inline preview (" + formatBytes(read.bytes) + ") — click Download to save"));
      return;
    }
    const rawBlob = read.blob || new Blob([read.buffer]);
    if (rawBlob.size > maxBytes) {
      stage.replaceChildren(buildPlaceholderCard(item, "File too large for inline preview (" + formatBytes(rawBlob.size) + ") — click Download to save"));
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
          dimsEl.textContent = img.naturalWidth + " × " + img.naturalHeight + " px";
        }
      });
      img.addEventListener("error", () => {
        stage.replaceChildren(buildPlaceholderCard(item, "Image preview unavailable — click Download to save"));
      });
      stage.replaceChildren(img);
    } else if (kind === "video") {
      const video = document.createElement("video");
      video.src = blobUrl;
      video.controls = true;
      video.preload = "metadata";
      video.addEventListener("error", () => {
        stage.replaceChildren(buildPlaceholderCard(item, "Video preview unavailable — click Download to save"));
      });
      stage.replaceChildren(video);
    } else if (kind === "audio") {
      const wrap = document.createElement("div");
      wrap.className = "viewer-placeholder viewer-audio-wrap";
      const icon = document.createElement("div");
      icon.className = "viewer-placeholder-icon";
      icon.textContent = "🎵";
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
        stage.replaceChildren(buildPlaceholderCard(item, "Audio preview unavailable — click Download to save"));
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
    stage.replaceChildren(buildPlaceholderCard(item, "Inline preview unavailable — click Download to save"));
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
    icon.textContent = "📁";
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
  addInfoField(infoGrid, "Format", (item.format || "—").toUpperCase());
  addInfoField(infoGrid, "Source / Host", item.host || (item.isAmplenote ? "Amplenote" : "External"));
  addInfoField(infoGrid, "URL", item.url, true);
  if (item.type === "Image" || (previewKind === "image" && hasHostBridge())) {
    dimsEl = addInfoField(infoGrid, "Dimensions", "Loading…");
  }
  if (item.created) addInfoField(infoGrid, "Created", item.created);
  if (item.updated) addInfoField(infoGrid, "Updated", item.updated);

  if (item.type === "Image" && sanitizeHref(item.url)) {
    const img = document.createElement("img");
    img.src = sanitizeHref(item.url);
    img.alt = item.name;
    img.addEventListener("load", () => {
      if (dimsEl && img.naturalWidth && img.naturalHeight) {
        dimsEl.textContent = img.naturalWidth + " × " + img.naturalHeight + " px";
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
      stage.replaceChildren(buildPlaceholderCard(item, "Video preview unavailable — click Download to save"));
    });
    stage.appendChild(video);
  } else if (item.type === "Attachment" && item.uuid && previewKind) {
    if (hasHostBridge()) {
      loadAttachmentPreview(item, stage, previewKind, dimsEl, previewToken);
    } else {
      stage.appendChild(buildPlaceholderCard(item, "Format: " + (item.format || "unknown").toUpperCase() + " • Open inside Amplenote to preview"));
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
    sub.textContent = "YouTube embed • If playback is blocked, use Copy URL in the info card";
    wrap.appendChild(iframe);
    wrap.appendChild(sub);
    stage.appendChild(wrap);
  } else {
    const isPdf = item.type === "Attachment" && String(item.format || "").toLowerCase() === "pdf";
    const sub = item.type === "Attachment"
      ? (isPdf
          ? "Inline PDF preview is blocked by Chrome inside Amplenote's sandbox — click Download to save"
          : "Format: " + (item.format || "unknown").toUpperCase() + " • Amplenote attachment")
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
  return parts.length ? parts.join(" • ") : "All Media";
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
        "Format: " + (r.format || "—").toUpperCase(),
        "Note: " + r.noteName,
        "Tags: " + (r.tagsList.join(", ") || "—"),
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
          escHtml((r.format || "—").toUpperCase()) +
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
      showToast("Saving " + state.filtered.length + " items as a note…");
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
          "Elapsed: " + secs + "s — scanning attachments, images, videos & links",
        ];
        metaEl.textContent = lines.join("\\n");
        metaEl.style.display = "block";
      };

      if (hideStatusModal._timer) clearInterval(hideStatusModal._timer);
      showStatusModal("busy", "Refreshing Media Cache…", "Rescanning your Amplenote notes for attachments, images, videos, and links. Please keep this tab open.");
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
            "Breakdown: " + counts.Attachment + " attachments • " + counts.Image + " images • " + counts.Video + " videos • " + counts.Link + " links",
            "Changes: " + deltaStr,
            "Duration: " + elapsedStr + " • " + cacheStr,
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
        showToast("Cache cleared — next open will rescan");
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
