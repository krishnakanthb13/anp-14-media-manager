# Code Documentation — `anp-14-media-manager`

## Architecture Overview

The plugin follows a layered ESM structure bundled by `esbuild.js` into a single Amplenote-compatible IIFE at `build/media-manager.compiled.js` (~163.8 KB).

```text
anp-14-media-manager/
├── media-manager.js              # Entry point: exports { appOption, linkOption, renderEmbed, onEmbedCall }
├── lib/
│   ├── constants.js              # Fresh regex factories, file types, themes, cache keys, prompt schemas
│   ├── utils/                    # Pure functions & cache helpers
│   │   ├── index.js
│   │   ├── cacheUtils.js         # loadMediaCache(), saveMediaCache(), clearMediaCache(), groupCachedMediaByNote()
│   │   ├── dateUtils.js          # getCurrentDateTime(), formatDateTime()
│   │   ├── mediaExtractors.js    # stripCodeContent(), extractors, host split, single-pass counters, mappers
│   │   └── formatters.js         # cleanDisplayText(), convertBrackets(), sanitizeCsvCell(), download formatters
│   ├── ui/                       # Pure string/HTML builders (zero CDN deps)
│   │   ├── mediaViewerBuilder.js # Full-screen interactive viewer (tag tree, stage, info card, pills, modals)
│   │   ├── reportTemplates.js    # Markdown headers/rows/footers for Report! & Lists! (0 for empty cells)
│   │   └── htmlExportTemplate.js # Legacy standalone HTML export with dark mode & filters
│   ├── api/                      # Side-effect boundary (Amplenote app.* & DOM downloads)
│   │   ├── index.js
│   │   ├── notesApi.js           # Tag filtering (OR/AND), UUID checks, scanNotesMedia(), openFullScreenViewer()
│   │   ├── auditApi.js           # Persistent audit note lookup/recreation & append
│   │   └── downloadHelper.js     # CORS proxy allowlist, saveRemoteUrlViaHost(), downloadTextFile() via app.saveFile
│   └── features/                 # Command & embed orchestrators
│       ├── index.js
│       ├── viewer.js             # appOption["Viewer! (Full Screen)"], renderEmbed, onEmbedCall
│       ├── report.js             # appOption["Report!"] (cache-first with live scan fallback)
│       ├── lists.js              # appOption["Lists!"] (cache-first with live scan fallback)
│       ├── download.js           # appOption["Download!"] (cache-first, app.saveFile + anchor fallback)
│       └── linkDownload.js       # linkOption["Download"] (CORS proxy + app.saveFile + anchor fallback)
└── test/                         # 9 Jest ESM suites (62 tests) + .log/.txt/.md reports
```

## Key Flows

### 1. Note Selection & Scanning (`lib/api/notesApi.js`)
- `fetchFilteredNotes(app, tagNamesOr, tagNamesAnd)` normalizes array or comma-separated tag inputs, unions OR tags, **intersects** AND tags (defaulting to `{ group: "^vault" }` when empty), deduplicates via `Map` keyed by `note.uuid`, and sorts case-insensitively by `note.name`.
- `scanNotesMedia(app, options)` scans notes cooperatively in batches (`SCAN_BATCH_SIZE = 10`) for **Attachment**, **Image**, **Video**, and **Link** items, deduplicating by `noteUuid|type|url`.
- All UUID-based API calls validate non-empty string input via `assertUUID()` and wrap calls in `try/catch` with contextual `console.error` logging.

### 2. Code-Safe Extraction & Display Cleanup (`lib/utils/mediaExtractors.js`, `formatters.js`)
- `stripCodeContent(markdown)` removes fenced code blocks (`` ``` `` / `~~~`) and inline backtick code spans while preserving line structure.
- **Videos**: Matched via `getVideoRegex()` (case-insensitive `mp4|mov|mpg|webm` on `images.amplenote.com`, allowing empty alt text `[^\]]*`).
- **External Links**: Matched via `getLinkRegex()`, excluding empty Rich Footnote links (`(?!\s*\))`), `attachment://`, `https://images.amplenote.com/`, and `https://www.amplenote.com/notes/`.
- **Single-Pass Grouping**: `countAttachmentsByExtension()`, `countImagesByExtension()`, and `countVideosByFormat()` are case-insensitive, query-string-safe (`split("?")[0]`), and null-guarded.
- **`cleanDisplayText(value, options)`**: Strips Amplenote HTML comments (`<!-- {...} -->`), inline HTML tags (`<mark>`, `<span>`, `<b>`, `<br>`, etc.), highlights (`==...==`, `^...^`), inline markdown markers (optional, preserving `snake_case` filenames), escaped punctuation, HTML entities (with `0..0x10ffff` code-point guards), and optional URL-encoding.

### 3. Caching, Embed RPC Bridge & Downloads (`lib/utils/cacheUtils.js`, `lib/api/downloadHelper.js`, `lib/features/viewer.js`)
- `renderMediaEmbed()` serves immediately from in-memory/`localStorage` cache (`ANP_MediaManager_Cache_v1`) when unscoped and not refreshing; falls back to cached data on scan errors.
- `saveMediaCache()` retries once on `QuotaExceededError` with a trimmed payload (`tagsList`/`noteUrl` omitted) and sets `degraded: true`.
- `groupCachedMediaByNote(tagNamesOr, tagNamesAnd)` returns note-grouped cached media matching OR/AND tags (or `null` when cache is empty/degraded), allowing `Report!`, `Lists!`, and `Download!` to skip redundant vault scans.
- `mediaViewerBuilder.js` communicates with the host using Amplenote's official **`window.callAmplenotePlugin(action, payload)`** bridge (`hasHostBridge()` / `callHost()`).
- `handleMediaEmbedCall()` handles:
  - `refresh` — rescans vault, persists cache, and returns `durationMs` + counts/metadata.
  - `clearCache` — clears in-memory and `localStorage` cache.
  - `openNote` — calls `navigateToNote(app, noteUuid)`.
  - `getAttachmentUrl` — returns `{ url }` via `app.getAttachmentURL(uuid)`.
  - `downloadMedia` — resolves fresh attachment URLs and delegates to `saveRemoteUrlViaHost()` (`https://plugins.amplenote.com/cors-proxy?apiurl=...` for allowlisted Amplenote hosts + `app.saveFile(blob, safeName)`).
  - `saveExportFile` — writes viewer exports (`.html`, `.json`, `.csv`, `.md`, `.txt`) via `app.saveFile` (with anchor fallback).
  - `saveAsNote` — creates and opens a Markdown snapshot note from the currently filtered view.

### 4. Interactive Viewer UI & Performance (`lib/ui/mediaViewerBuilder.js`)
- Zero-CDN, XSS-safe DOM built with `document.createElement` + `textContent`/`replaceChildren()`, `escapeJsonForScript()`, and `sanitizeHref()`. All `\n` and regex escapes inside the template literal are double-escaped and verified via `new Function(...)` in tests.
- **Sandbox-Safe Actions**: Omits **Open** buttons (since Amplenote's iframe lacks `allow-popups`) and anchor `target="_blank"`; uses **Download** for `Attachment`/`Image`/`Video` and **Copy** for `Link`.
- **Inline Attachment Previews**: Fetches allowlisted attachments via `cors-proxy` into local `blob:` URLs for images, videos, audio (`<audio controls>`), and plain text/code (`<pre>`), with `15 MB` / `512 KB` caps, `revokeActivePreview()`, and `activePreviewToken` race guards. PDFs render a download card because Chrome blocks nested PDF `<iframe>` inside Amplenote's sandbox.
- **Tag Tree & Type Dots**: Top media filter buttons share `.pill-dot` colors with pills. Switching media types updates tag counts, hides zero-count tags (and `(Untagged)` when `0`), hides parent carets with no visible children, and prunes zero-count selected tags.
- **Performance Optimizations**:
  - `.theme-switching` suppresses CSS transitions/animations for one frame during `applyTheme()` (canceling queued RAFs).
  - O(1) pill selection via `updateSelectedPill()` and `pillElByKey` / `itemByKey` maps.
  - Batched pill rendering (`PILLS_BATCH_SIZE = 240`) with passive scroll auto-append, **Load more** button, and automatic batch expansion during keyboard `ArrowLeft`/`ArrowRight` navigation.
  - Event delegation on `#pills-wrap`, CSS `contain: layout style`, `content-visibility: auto`, and `90ms` debounced search/tag-search.
- **Text Wrapping**: Uses `overflow-wrap: anywhere; word-break: normal; text-wrap: balance;` instead of `word-break: break-all` to prevent mid-word breaks.

### 5. Legacy Feature Handlers (`lib/features/report.js`, `lists.js`, `download.js`, `linkDownload.js`)
- Each handler wraps `app.prompt` and main logic in `try/catch/finally` with `app.alert` feedback and `setPluginStatus` progress cleanup.
- `reportTemplates.js` outputs `0` instead of `" - "` in `dashOrCount()` so Amplenote's `=sum(below)` / `=sum(above)` formulas evaluate cleanly on every column, and runs note titles through `cleanDisplayText()`.
- `runLists()` uses a shared case-insensitive, query-string-safe `hasExt()` helper and cleans displayed note/media labels.
- `runDownload()` uses `DOWNLOAD_FILENAME_MAP`, fetches markdown only when needed, passes `app` to `downloadTextFile()` (`app.saveFile` with anchor fallback), and alerts when no matching media is found.
- `runLinkDownload()` validates attachment UUIDs and uses `saveRemoteUrlViaHost()` (`cors-proxy` + `app.saveFile`), falling back to `triggerAttachmentDownload()` if `app.saveFile` is unavailable.

### 6. Audit Logging (`lib/api/auditApi.js`)
- Reads `app.settings["Media_Manager_Audit_UUID [Do not Edit!]"]` and verifies it via `app.findNote` when available; creates/recreates `MD Media Manager: Audit` tagged `-reports/-media-manager` if missing or deleted.
- Audit errors are caught and logged without aborting user actions.

## Testing

Jest runs in ESM mode (`NODE_OPTIONS="--experimental-vm-modules"`). All **9 suites (62 tests)** cover happy paths, edge cases, error handling, inline `<script>` compilation, `window.callAmplenotePlugin` bridge assertions, `cors-proxy` + `app.saveFile` downloads, and security/performance regressions.
