# Release Notes — Amplenote Media Manager (`anp-14-media-manager`)

## v0.0.27 (2026-12-27)

Full-screen interactive Media Manager release with Audio & YouTube support, hardened caching and validation, refreshed bundle, and complete documentation.

- **Install Plugin:** https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
- **Video Walkthrough:** https://youtu.be/3I0B9QDltJ0

### 🚀 New Features
- **Interactive Full-Screen Viewer (`Viewer! (Full Screen)`)**: Cache-first explorer across **Attachments**, **Images**, **Videos**, **Audio**, and external **Links** with color-coded type filter buttons, collapsible `/` nested tag tree (`FREE` / `OR` / `AND` modes), debounced search (`/` or `Ctrl+F`), and 8 instant-switching themes (`T`).
- **Audio Support & Custom Player**: Dedicated **Audio** filter tab, theme-native custom audio player (play/pause, seek bar, elapsed/duration, mute toggle), and `.aac`, `.mid`, `.m4a`, `.mp3`, `.mpeg`, `.mp4` (audio MIME), `.ogg`, `.wav`, and `.flac` support across `Report!`, `Lists!`, and `Download!`.
- **YouTube Embeds & Filter**: Compact **YouTube** toggle button next to the item count, with privacy-enhanced `16:9` `youtube-nocookie.com` inline embeds (supporting `watch`, `youtu.be`, `shorts`, `embed`, `live`, and timestamps).
- **Save as Note & Multi-Format Export**: Export filtered views as **HTML**, **JSON**, **CSV**, **Markdown**, or **TXT** via `app.saveFile` (with anchor fallback), or create a Markdown snapshot note directly inside Amplenote.

### ⚡ Improvements
- **Rich Refresh & Smart Caching**: Local metadata cache (`ANP_MediaManager_Cache_v1`, 24-hour freshness) with live elapsed timer, `+added / -removed` delta summary, cache-status indicators, and automatic fallback to live scans when stale or degraded.
- **Cleaner Tables & Labels**: Numeric `0` output in `Report!` tables so Amplenote `=sum(below)` / `=sum(above)` formulas calculate accurately; shared display cleanup strips inline annotations, HTML tags, markdown styles, and URL-encoded filenames.
- **Batched Rendering & Navigation**: Renders `240` pills per batch with auto-scroll loading, O(1) keyboard selection (`←` / `→`), and a built-in Help/shortcuts modal (`?` / `h`).
- **Upgraded Legacy Commands**: `Report!`, `Lists!`, `Download!`, and `linkOption.Download` now reuse warm caches, sanitize labels/cells, alert on empty exports, and download through Amplenote's CORS proxy + `app.saveFile`.

### 🐛 Bug Fixes
- **Hardened Extraction & Parsing**: Code-safe Markdown extraction skips fenced code blocks and inline code spans; balanced-parenthesis link parsing ignores image syntax and restricts links to `http:` / `https:`.
- **Partial Scan Resilience**: Switched note scanning to `Promise.allSettled` so a single API failure no longer discards other media from the same note.
- **Security & Validation**: Strict UUID validation (supporting `local-` note UUIDs), filename sanitization (traversal, Windows reserved names, length caps), CORS proxy host/protocol allowlisting, and safe audit note appending with automatic recreation if deleted.

### 📚 Documentation
- **Plugin Entry Header**: Added JSDoc file-header documentation to `media-manager.js` covering all exported entry points.
- **Updated `README.md`**: Added the 7-step Amplenote Plugin Note installation guide, metadata & settings table (`Media_Manager_Audit_UUID [Do not Edit!]`), and technical architecture summary.
- **Release & Video Assets**: Added GPL v3 `LICENSE`, `RELEASE_NOTES.md`, `SOCIAL_MEDIA.md`, and `youtube/PREP.md`.

### 🏗️ Infrastructure & Maintenance
- **Rebuilt Bundle**: Compiled `build/media-manager.compiled.js` (`209,941` bytes / `205.02 KB`) via `node esbuild.js 14`, verified as an Amplenote-compatible IIFE with no module exports.
- **Test Verification**: `106/106` Jest tests passing across `11` test suites (`cacheUtils`, `dateUtils`, `downloadHelper`, `features`, `formatters`, `htmlExportTemplate`, `mediaExtractors`, `notesApi`, `reportTemplates`, `viewer`, `auditApi`).
- **Recent History (since `v0.0.17`):** Includes `v0.0.18`–`v0.0.26` covering cache schema hardening, balanced link parser, audio/webp/json counters, UUID validation, custom audio player, YouTube embeds, expanded regression tests, and docs sync.
