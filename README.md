# Amplenote Media Manager (`anp-14-media-manager`)

An Amplenote plugin that interactively views, caches, audits, summarizes, lists, and exports attachments, images, videos, and external links across your notes using tag-based filtering.

- **Install Plugin:** https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
- **Video Walkthrough:** https://youtu.be/3I0B9QDltJ0

## Installation

**Quick Install (Recommended):** Install directly from the [Amplenote Plugin Marketplace](https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen).

**Manual Installation:**

1. **Bundle the Plugin** (from the repository root):
   ```powershell
   node esbuild.js 14
   ```
2. **Create a Plugin Note**: Create a new note in Amplenote (e.g., named `Media Manager Plugin`).
3. **Setup Metadata Table**: At the very top of the note, create a table with the rows shown in the **Plugin Note Metadata & Settings Table** below.
4. **Add Settings**: Ensure the `setting` row is included below `icon` for the audit note UUID (`Media_Manager_Audit_UUID [Do not Edit!]`).
5. **Insert Code Block**: Below the table, create a single JavaScript code block (`` ```javascript ``).
6. **Paste Compiled Code**: Copy the contents of `build/media-manager.compiled.js` and paste them inside that code block.
7. **Activate**: Go to **Account Settings** -> **Plugins**, and select the note you just created.

### Plugin Note Metadata & Settings Table

| Field | Value |
| :--- | :--- |
| `name` | Media Manager |
| `description` | Interactively view, cache, audit, summarize, list, and export attachments, images, videos, audio, and external links across your notes. |
| `icon` | perm_media |
| `setting` | Media_Manager_Audit_UUID [Do not Edit!] |

## Features

### App Options
- **`Viewer! (Full Screen)`** — Opens an interactive, cache-first dashboard inside Amplenote covering **Attachments**, **Images**, **Videos**, and external **Links**:
  - **Type Filter Bar with Color Dots**: Top `All` / `Attachments` / `Images` / `Videos` / `Audio` / `Links` buttons share the same color-coded dots as media pills (with active contrast ring). Audio attachments (`.aac`, `.mid`, `.m4a`, `.mp3`, `.mpeg`, `.ogg`, `.wav`, `.flac`, or `audio/` MIME including `.mp4` audio) appear under **Audio** and are excluded from **Attachments** so categories don't overlap while staying `type: "Attachment"` in the cache and exports.
  - **Hierarchical Tag Tree Sidebar**: Collapsible `/` nested tags with `FREE` / `OR` / `AND` modes, dynamic counts scoped to the selected media type (zero-count tags and `(Untagged)` when empty are hidden; zero-count active selections auto-prune), and debounced tag search.
  - **Selected-File Viewer & Info Card**: Inline preview for images (with dimensions, including image attachments), `<video controls>`, a **full-width, theme-native custom audio player** (play/pause, seek bar, elapsed/duration, mute toggle styled with `--type-aud` across all 8 themes), **privacy-enhanced YouTube embeds** (`youtube-nocookie.com/embed/<id>` in a responsive `16:9` iframe with timestamp support and Copy URL fallback), and plain text/code attachments (`.txt`, `.md`, `.csv`, `.json`, `.log`, `.xml`, `.yaml`, `.yml` via `cors-proxy` + `blob:` URL). Previews abort previous requests, stream-guard the byte cap (`15 MB` / `512 KB`), and only proxy allowlisted Amplenote hosts. PDFs and Office files display a clean download card (Chrome blocks nested PDF `<iframe>` inside Amplenote's sandbox). Full metadata card shows note name, tags, format, source/host, copyable URL, timestamps, and **Open Note**.
  - **YouTube Filter Button**: Compact **`YouTube`** toggle beside the `xx items` pill counter filters any current view down to YouTube links (keeping `type: "Link"` in the cache and exports) and updates tag counts dynamically.
  - **Sandbox-Safe Media Pills**: Compact pills showing each file's type dot, cleaned display name, **Download** button for `Attachment` / `Image` / `Video` (via Amplenote's CORS proxy + `app.saveFile`), and **Copy** button for external `Link` items. **Open** buttons are intentionally omitted because Amplenote's sandboxed iframe blocks `allow-popups`.
  - **Rich Refresh & Caching**: Stores metadata and links only in browser `localStorage` (`ANP_MediaManager_Cache_v1`, `schemaVersion: 1`) with last-refreshed timestamp, **Refresh** (live elapsed timer + summary showing totals, type breakdown, `+added / -removed` delta, duration, and cache status), and **Clear Cache**. Scoped embeds (`noteUuid`/tags) preserve their scope on Refresh and never overwrite the global cache. Legacy commands reuse a warm cache only while fresh (`24h`), label the cache timestamp in their output, and fall back to a live scan when stale or degraded.
  - **Export & Save as Note**: Export filtered views as **HTML**, **JSON**, **CSV**, **Markdown**, or **Plain Text (`.txt`)** via `app.saveFile` (with anchor fallback), or click **Save as Note** to create a Markdown snapshot note inside Amplenote.
  - **Performance, Guide & Themes**: Instant one-frame theme cycling across 8 themes (`T`), batched pill rendering (`240` per batch with auto-scroll loading), O(1) pill selection (`←` / `→`), debounced search (`/` or `Ctrl+F`), and Help/shortcuts modal (`?` / `h`).
- **`Report!`** — Generates a summary count table note (`MD Media Manager: Report <YYYYMMDD>_<HHMMSS>`) outputting numeric `0` (not `-`) for empty cells so Amplenote `=sum(below)` / `=sum(above)` formulas evaluate cleanly on every column. Reuses a fresh viewer cache when available and notes the cache timestamp; table titles/tags are cleaned and pipe/newline escaped.
  - **Basic**: Attachments, All Images, Amplenote-hosted Images, Non-Amplenote Images, Amplenote Videos, and External Links.
  - **Advanced - Attachments**: `.xlsx`, `.xls`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.pdf`, `.json`.
  - **Advanced - Images**: `.jpg/.jpeg`, `.png`, `.gif`, `.bmp`, `.webp`, and `Others`.
  - **Advanced - Videos**: `.mp4`, `.mov`, `.mpg`, `.webm`.
  - **Advanced - Audio**: `.aac`, `.mid`, `.m4a`, `.mp3`, `.mpeg`, `.mp4` (audio MIME), `.ogg`, `.wav`, `.flac`.
- **`Lists!`** — Generates a collapsible document-style listing note (`MD Media Manager: List <YYYYMMDD>_<HHMMSS>`) grouped by note and file type (including **Audio** attachments), with cleaned labels, deduplicated links, and clickable links (case-insensitive & query-string/hash safe). Reuses a fresh viewer cache when available and notes the cache timestamp.
- **`Download!`** — Exports deduplicated, filtered media metadata (including **Audio** attachments via `all-audio`) via `app.saveFile` (with anchor fallback) in **Markdown Table**, **CSV**, **TXT**, **JSON**, or an interactive dark-mode-capable **HTML** viewer. Alerts when no matching media items are found (for every format, including MD/CSV), normalizes empty formats instead of emitting `null`, and escapes Markdown table cells.

### Link Option
- **`Download`** — Validates an attachment UUID link and downloads it using Amplenote's CORS proxy + `app.saveFile` (with anchor fallback on older clients).

### Inline Preview Support (Viewer)

| Media / Attachment Type | Extensions | Displayed Automatically? | How / Limit |
|---|---|---|---|
| **Images** | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.bmp`, `.avif` | Yes | `<img>` (attachments fetched via `cors-proxy` + `blob:`, max `15 MB`) |
| **Videos** | `.mp4`, `.webm`, `.mov`, `.mpg`, `.ogv` | Yes | `<video controls>` (attachments via `cors-proxy` + `blob:`, max `15 MB`) |
| **Audio** | `.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`, `.mpeg` (plus `.mp4` with `audio/` MIME) | Yes | `<audio controls>` via `cors-proxy` + `blob:` (max `15 MB`) |
| **Plain Text / Code** | `.txt`, `.md`, `.csv`, `.json`, `.log`, `.xml`, `.yaml`, `.yml` | Yes | `<pre>` via safe `textContent` (max `512 KB`) |
| **PDFs** | `.pdf` | No (sandbox limit) | Chrome blocks nested PDF `<iframe>` inside Amplenote's sandbox — shows Download & Copy URL card |
| **Office / Archives / Other** | `.xlsx`, `.xls`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.zip`, etc. | No | Requires external software — shows Download & Copy URL card |
| **External Links** | `http://`, `https://`, etc. | YouTube only | YouTube links (`watch`, `youtu.be`, `shorts`, `embed`, `live`) render a `16:9` `youtube-nocookie.com` embed; other links show **Copy** icon and metadata card (`Open Note` supported) |

### Upgraded Legacy Modes vs. Full Screen Viewer

| Mode | Role | Upgrades Included |
|---|---|---|
| **`Viewer! (Full Screen)`** | Primary interactive explorer | Cache-first UI, inline previews, color-coded type dots, dynamic tag counts (hides `0`), rich refresh timer & delta summary, `.html`/`.json`/`.csv`/`.md`/`.txt` exports, **Save as Note**, instant theme switching, batched pills |
| **`Report!`** | Persistent count table note | Reuses warm cache (`groupCachedMediaByNote`), cleans note titles (`cleanDisplayText`), outputs `0` instead of `-` so `=sum(below)`/`=sum(above)` formulas work cleanly |
| **`Lists!`** | Persistent grouped link note | Reuses warm cache, cleans note & media labels, case-insensitive & query-string-safe extension grouping |
| **`Download!`** | Quick headless bulk export | Reuses warm cache, cleans labels in CSV/MD/TXT/JSON/HTML, saves via `app.saveFile` (with anchor fallback), empty-result alert |
| **`linkOption.Download`** | One-click single attachment download | Uses Amplenote's `cors-proxy` + `app.saveFile` (with anchor fallback on older clients), cleans filename |

### Tag Filtering, Formatting Cleanup & Audit Logging
- Filter using **OR tags** (comma-separated, up to 10), **AND tags** (properly intersected, up to 10), or leave blank to scan the `^vault` group.
- Results are automatically deduplicated by note UUID and sorted alphabetically; media items are deduplicated consistently across Viewer, Report, Lists, and Download.
- Code-safe extraction skips video and link patterns inside fenced code blocks (`` ``` `` / `~~~`) and inline backtick code spans. The Markdown link parser ignores image syntax (`![alt](url)`), supports balanced parentheses in URLs and optional titles/`<url>` destinations, accepts only `http:`/`https:` links (excluding Amplenote image/note URLs), and captures empty-alt and query-string videos. Attachment/image API failures use `Promise.allSettled` so partial note media is retained; UUID-less attachments are skipped.
- Shared display cleanup strips Amplenote HTML-comment annotations (`<!-- {"cycleColor": ...} -->`), inline HTML tags (`<mark>`, `<span>`, `<b>`, etc.), highlights (`==...==`, `^...^`), inline markdown styles, escaped punctuation, HTML entities, and URL-encoded filenames.
- Every run appends an entry (using `insertNoteContent` with `{ atEnd: true }`) to a persistent `MD Media Manager: Audit` note tagged `-reports/-media-manager` (auto-recreated if deleted; lookup errors don't abort logging).
- Embed RPCs and navigation validate note/attachment identifiers (supporting `local-` note UUIDs), download/export filenames are sanitized against traversal, reserved Windows names, and length limits, and CORS-proxy URLs reject credentials, non-https, and non-default ports.

## Configuration

| Setting Key | Purpose |
|---|---|
| `Media_Manager_Audit_UUID [Do not Edit!]` | Stores the UUID of the persistent audit log note (auto-created on first run). |

## Development & Testing

```powershell
# Run unit & regression tests
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-14-media-manager/test" --verbose

# Format & lint
npx prettier --write "anp-14-media-manager/media-manager.js" "anp-14-media-manager/lib/**/*.js" "anp-14-media-manager/test/**/*.js"
npx eslint "anp-14-media-manager/"

# Bundle
node esbuild.js 14
```

## Technical Details

The plugin is modularized under `lib/` and bundled into a single Amplenote-compatible IIFE file at `build/media-manager.compiled.js` using `esbuild` (`node esbuild.js 14`):

- **`media-manager.js`** — Plugin entry point exporting `appOption`, `linkOption`, `renderEmbed`, and `onEmbedCall`.
- **`lib/constants.js`** — Shared configuration, MIME/extension tables, prompt definitions, cache keys, theme presets, and CORS proxy allowlist.
- **`lib/api/`** — Amplenote API wrappers and I/O helpers (`notesApi.js`, `auditApi.js`, `downloadHelper.js`, `index.js`).
- **`lib/features/`** — Action handlers (`viewer.js`, `report.js`, `lists.js`, `download.js`, `linkDownload.js`, `index.js`).
- **`lib/ui/`** — Self-contained viewer and report/export templates (`mediaViewerBuilder.js`, `reportTemplates.js`, `htmlExportTemplate.js`).
- **`lib/utils/`** — Extraction, display cleanup, formatting, date, and cache helpers (`mediaExtractors.js`, `formatters.js`, `dateUtils.js`, `cacheUtils.js`, `index.js`).

> **Note:** `esbuild.js` wraps the bundled output in an IIFE (`(() => { ... return media_manager_default; })()`) with no `export default` or `module.exports` so Amplenote can evaluate it directly.

## Documentation

- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Module layout, API contracts, and data flow.
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Architectural rationale and security/reliability principles.
- [SECURITY.md](SECURITY.md) — Security audit history and remediations.
- Latest Jest test run: **106/106 passing across 11 suites** (`eslint` clean, `node esbuild.js 14` built).

## Contributing & License

Contributions and bug reports are welcome via issues or pull requests. See the repository root for license details.
