# Code Documentation — `anp-14-media-manager`

## Architecture Overview

The plugin follows a layered ESM structure bundled by `esbuild.js` into a single Amplenote-compatible IIFE at `build/media-manager.compiled.js` (~163.8 KB).

```text
anp-14-media-manager/
├── media-manager.js              # Entry point: exports { appOption, linkOption, renderEmbed, onEmbedCall }
├── lib/
│   ├── constants.js              # Regex factories, UUID/note-UUID regexes, CORS proxy allowlist, file types, themes, cache keys/staleness, prompt schemas
│   ├── utils/                    # Pure functions & cache helpers
│   │   ├── index.js
│   │   ├── cacheUtils.js         # loadMediaCache(), saveMediaCache() (schemaVersion), clearMediaCache(), groupCachedMediaByNote() (24h freshness)
│   │   ├── dateUtils.js          # getCurrentDateTime() (padded YYYYMMDD/HHMMSS), formatDateTime() (tolerant of invalid/missing)
│   │   ├── mediaExtractors.js    # stripCodeContent(), markdown link parser, extractors, host split, counters, dedupe/mappers, format helpers
│   │   └── formatters.js         # cleanDisplayText(), convertBrackets(), escapeMarkdownTableCell(), sanitizeCsvCell(), download formatters
│   ├── ui/                       # Pure string/HTML builders (zero CDN deps)
│   │   ├── mediaViewerBuilder.js # Full-screen interactive viewer (tag tree, stage, info card, pills, modals)
│   │   ├── reportTemplates.js    # Markdown headers/rows/footers for Report! & Lists! (0 for empty cells)
│   │   └── htmlExportTemplate.js # Legacy standalone HTML export with dark mode & filters
│   ├── api/                      # Side-effect boundary (Amplenote app.* & DOM downloads)
│   │   ├── index.js
│   │   ├── notesApi.js           # Tag filtering (OR/AND), isValidUuid()/safe ID checks, allSettled scanNotesMedia(), null-safe wrappers, openFullScreenViewer()
│   │   ├── auditApi.js           # Persistent audit note lookup/recreation (lookup errors tolerated) & atEnd append
│   │   └── downloadHelper.js     # Hardened CORS proxy URL builder, sanitizeDownloadFilename(), saveRemoteUrlViaHost(), downloadTextFile() via app.saveFile
│   └── features/                 # Command & embed orchestrators
│       ├── index.js
│       ├── viewer.js             # appOption["Viewer! (Full Screen)"], renderEmbed, onEmbedCall
│       ├── report.js             # appOption["Report!"] (cache-first with live scan fallback)
│       ├── lists.js              # appOption["Lists!"] (cache-first with live scan fallback)
│       ├── download.js           # appOption["Download!"] (cache-first, app.saveFile + anchor fallback)
│       └── linkDownload.js       # linkOption["Download"] (CORS proxy + app.saveFile + anchor fallback)
└── test/                         # 11 Jest ESM suites (106 tests) + .log/.txt/.md reports
```

## Key Flows

### 1. Note Selection & Scanning (`lib/api/notesApi.js`)
- `fetchFilteredNotes(app, tagNamesOr, tagNamesAnd)` normalizes array or comma-separated tag inputs, unions OR tags, **intersects** AND tags (defaulting to `{ group: "^vault" }` when empty), deduplicates via `Map` keyed by `note.uuid`, and sorts case-insensitively by `note.name`.
- `scanNotesMedia(app, options)` scans notes cooperatively in batches (`SCAN_BATCH_SIZE = 10`) for **Attachment**, **Image**, **Video**, and **Link** items, deduplicating by `noteUuid|type|url`. Per-note reads use `Promise.allSettled` so partial media is retained; a note only counts as failed when all three sources reject. UUID-less attachments are skipped, timestamps remain raw ISO strings, and link formats go through `formatFromUrl()`.
- API wrappers validate identifiers via safe-identifier checks (`assertUUID` rejects path characters), normalize `getNoteAttachments`/`getNoteImages` `null` results to `[]` (per Amplenote docs), and wrap calls in `try/catch` with contextual `console.error` logging. `isValidUuid()` validates strict note UUIDs (optional `local-` prefix) and attachment UUIDs at boundary points.

### 2. Code-Safe Extraction & Display Cleanup (`lib/utils/mediaExtractors.js`, `formatters.js`)
- `stripCodeContent(markdown)` removes fenced code blocks (`` ``` `` / `~~~`) and inline backtick code spans while preserving line structure.
- **Videos**: Matched via `getVideoRegex()` (case-insensitive `mp4|mov|mpg|webm` on `images(?:-dev)?.amplenote.com`, allowing empty alt text and optional `?query`/`#fragment` suffixes; extension captured separately).
- **External Links**: Parsed by a balanced-paren Markdown link parser that skips image syntax (`![alt](url)`), handles optional titles and `<url>` destinations, accepts only `http:`/`https:`, and excludes Amplenote image/note URLs. Results are deduplicated by URL.
- **Single-Pass Grouping**: `countAttachmentsByExtension()` (includes `.json`), `countImagesByExtension()` (includes `.webp`), `countAudioByFormat()` / `isAudioAttachment()` (`.aac`, `.mid`, `.m4a`, `.mp3`, `.mpeg`, `.ogg`, `.wav`, `.flac`, plus `.mp4` gated on `audio/` MIME), and `countVideosByFormat()` are case-insensitive, query/hash-string-safe, and null-guarded.
- **`cleanDisplayText(value, options)`**: Strips Amplenote HTML comments (`<!-- {...} -->`), inline HTML tags (`<mark>`, `<span>`, `<b>`, `<br>`, etc.), highlights (`==...==`, `^...^`), inline markdown markers (optional, preserving `snake_case` filenames), escaped punctuation, HTML entities (with `0..0x10ffff` code-point guards), and optional URL-encoding.

### 3. Caching, Embed RPC Bridge & Downloads (`lib/utils/cacheUtils.js`, `lib/api/downloadHelper.js`, `lib/features/viewer.js`)
- `renderMediaEmbed()` serves immediately from in-memory/`localStorage` cache (`ANP_MediaManager_Cache_v1`) when unscoped and not refreshing; falls back to cached data on scan errors.
- `saveMediaCache()` writes `schemaVersion: 1`, retries once on `QuotaExceededError` with a trimmed payload (`tagsList`/`noteUrl` omitted), and sets `degraded: true`.
- `groupCachedMediaByNote(tagNamesOr, tagNamesAnd, options)` returns note-grouped cached media matching OR/AND tags, or `null` when the cache is empty/degraded or older than `CACHE_STALE_AFTER_MS` (24h; override with `maxAgeMs: 0`), allowing `Report!`, `Lists!`, and `Download!` to reuse fresh data while falling back to a live scan when stale. Cached timestamps stay raw ISO values and are formatted only at render time.
- `mediaViewerBuilder.js` communicates with the host using Amplenote's official **`window.callAmplenotePlugin(action, payload)`** bridge (`hasHostBridge()` / `callHost()`).
- `handleMediaEmbedCall()` handles:
  - `refresh` — rescans the vault (or the preserved embed scope when `{ noteUuid, tagNamesOr, tagNamesAnd }` is sent), persists cache only for unscoped scans, and returns `durationMs` + counts/metadata.
  - `clearCache` — clears in-memory and `localStorage` cache.
  - `openNote` — validates the note UUID (`local-` allowed) and calls `navigateToNote(app, noteUuid)`.
  - `getAttachmentUrl` — validates a strict attachment UUID and returns `{ url }` via `app.getAttachmentURL(uuid)`.
  - `downloadMedia` — validates attachment UUIDs, resolves fresh attachment URLs, and delegates to `saveRemoteUrlViaHost()` (`https://plugins.amplenote.com/cors-proxy?apiurl=...` for allowlisted Amplenote hosts + `app.saveFile(blob, safeName)`).
  - `saveExportFile` — sanitizes the filename and writes viewer exports (`.html`, `.json`, `.csv`, `.md`, `.txt`) via `app.saveFile` (with anchor fallback).
  - `saveAsNote` — creates and opens a Markdown snapshot note from the currently filtered view (table cells pipe/newline escaped).

### 4. Interactive Viewer UI & Performance (`lib/ui/mediaViewerBuilder.js`)
- Zero-CDN, XSS-safe DOM built with `document.createElement` + `textContent`/`replaceChildren()`, `escapeJsonForScript()`, and `sanitizeHref()`. All `\n` and regex escapes inside the template literal are double-escaped and verified via `new Function(...)` in tests.
- **Sandbox-Safe Actions**: Omits **Open** buttons (since Amplenote's iframe lacks `allow-popups`) and anchor `target="_blank"`; uses **Download** for `Attachment`/`Image`/`Video` and **Copy** for `Link`.
- **Inline Attachment Previews & YouTube Embeds**: Fetches allowlisted attachments via `cors-proxy` into local `blob:` URLs for images, videos (including `.mpg` as `video/mpeg` and `.ogv` as `video/ogg`), audio (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`, `.mpeg`, plus `audio/` MIME attachments such as `.mp4` audio rendered in a full-width, theme-native custom `.audio-player` backed by `<audio preload="metadata">`), and plain text/code (`<pre>`), with `15 MB` / `512 KB` caps enforced while streaming, `AbortController` cancellation, `revokeActivePreview()`, proxy host validation, image-attachment dimensions, and `activePreviewToken` race guards. For `Link` items, `parseYouTubeEmbed()` (with `parseYouTubeStartSeconds()`) extracts valid 11-char IDs from YouTube URLs and renders a lazy-loaded `16:9` `https://www.youtube-nocookie.com/embed/<id>` iframe. PDFs render a download card because Chrome blocks nested PDF `<iframe>` inside Amplenote's sandbox.
- **Tag Tree, Type Dots & YouTube Toggle**: Top media filter buttons (`All`, `Attachments`, `Images`, `Videos`, `Audio`, `Links`) share `.pill-dot` colors with pills. `itemMatchesMediaType()` keeps `Audio` (audio-extension or `audio/` MIME attachments) and `Attachments` (non-audio attachments) mutually exclusive while keeping `type: "Attachment"` in cache/exports, and enforces the optional `#btn-yt-filter` (`state.onlyYouTube`) toggle beside `#pills-count` (keeping YouTube links as `type: "Link"`). Switching media types or toggling YouTube updates tag counts, hides zero-count tags (and `(Untagged)` when `0`), hides parent carets with no visible children, and prunes zero-count selected tags.
- **Performance Optimizations**:
  - `.theme-switching` suppresses CSS transitions/animations for one frame during `applyTheme()` (canceling queued RAFs).
  - O(1) pill selection via `updateSelectedPill()` and `pillElByKey` / `itemByKey` maps.
  - Batched pill rendering (`PILLS_BATCH_SIZE = 240`) with passive scroll auto-append, **Load more** button, and automatic batch expansion during keyboard `ArrowLeft`/`ArrowRight` navigation.
  - Event delegation on `#pills-wrap`, CSS `contain: layout style`, `content-visibility: auto`, and `90ms` debounced search/tag-search.
- **Text Wrapping**: Uses `overflow-wrap: anywhere; word-break: normal; text-wrap: balance;` instead of `word-break: break-all` to prevent mid-word breaks.

### 5. Legacy Feature Handlers (`lib/features/report.js`, `lists.js`, `download.js`, `linkDownload.js`)
- Each handler wraps `app.prompt` and main logic in `try/catch/finally` with `app.alert` feedback and `setPluginStatus` progress cleanup.
- `reportTemplates.js` outputs `0` instead of `" - "` in `dashOrCount()` so Amplenote's `=sum(below)` / `=sum(above)` formulas evaluate cleanly on every column, and runs note titles through `cleanDisplayText()` + `escapeMarkdownTableCell()` for titles and tags.
- Legacy commands validate option values, deduplicate media consistently, use `Promise.allSettled` where multiple note sources are read, label cached data with its refresh timestamp, and include cache/live-scan info in audit entries.
- `runLists()` uses a shared case-insensitive, query/hash-safe `hasExt()` helper, skips UUID-less attachments, and cleans displayed note/media labels.
- `runDownload()` uses `DOWNLOAD_FILENAME_MAP`, fetches markdown only when needed, normalizes null/empty formats, escapes Markdown cells, tracks matched item count so every format alerts when nothing matched, passes `app` to `downloadTextFile()` (`app.saveFile` with anchor fallback, delayed `revokeObjectURL`).
- `runLinkDownload()` validates attachment UUIDs and uses `saveRemoteUrlViaHost()` (`cors-proxy` + `app.saveFile`), falling back to `triggerAttachmentDownload()` if `app.saveFile` is unavailable.

### 6. Audit Logging (`lib/api/auditApi.js`)
- Reads `app.settings["Media_Manager_Audit_UUID [Do not Edit!]"]` and verifies it via `app.findNote` when available (lookup errors warn and still attempt to append); creates/recreates `MD Media Manager: Audit` tagged `-reports/-media-manager` if missing or deleted.
- Appends with `app.insertNoteContent(handle, content, { atEnd: true })` per Amplenote's API default (which otherwise prepends), and catches/logs audit errors without aborting user actions.

## Testing

Jest runs in ESM mode (`NODE_OPTIONS="--experimental-vm-modules"`). All **11 suites (106 tests)** cover happy paths, edge cases, error handling, inline `<script>` compilation, `window.callAmplenotePlugin` bridge assertions, scoped refresh, UUID validation, partial scan resilience, Markdown link parsing, report-table escaping, cache schema/staleness, filename sanitization/proxy allowlist, `cors-proxy` + `app.saveFile` downloads, Audio/`webp`/`json` support, and security/performance regressions. `eslint` is clean and `node esbuild.js 14` builds `build/media-manager.compiled.js`.
