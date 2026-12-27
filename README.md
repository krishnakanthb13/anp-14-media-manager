# Amplenote Media Manager (`anp-14-media-manager`)

An Amplenote plugin that interactively views, caches, audits, summarizes, lists, and exports attachments, images, videos, and external links across your notes using tag-based filtering.

## Quick Start

1. Bundle the plugin from the repository root:
   ```powershell
   node esbuild.js 14
   ```
2. Copy the compiled output from `build/media-manager.compiled.js` into a new Amplenote plugin note.
3. Run any of the plugin actions from the Amplenote app menu or via a link context menu.

## Features

### App Options
- **`Viewer! (Full Screen)`** — Opens an interactive, cache-first dashboard inside Amplenote covering **Attachments**, **Images**, **Videos**, and external **Links**:
  - **Type Filter Bar with Color Dots**: Top `All` / `Attachments` / `Images` / `Videos` / `Links` buttons share the same color-coded dots as media pills (with active contrast ring).
  - **Hierarchical Tag Tree Sidebar**: Collapsible `/` nested tags with `FREE` / `OR` / `AND` modes, dynamic counts scoped to the selected media type (zero-count tags and `(Untagged)` when empty are hidden; zero-count active selections auto-prune), and debounced tag search.
  - **Selected-File Viewer & Info Card**: Inline preview for images (with dimensions), `<video controls>`, audio attachments (`<audio controls>`), and plain text/code attachments (`.txt`, `.md`, `.csv`, `.json`, `.log`, `.xml`, `.yaml`, `.yml` via `cors-proxy` + `blob:` URL). PDFs and Office files display a clean download card (Chrome blocks nested PDF `<iframe>` inside Amplenote's sandbox). Full metadata card shows note name, tags, format, source/host, copyable URL, timestamps, and **Open Note**.
  - **Sandbox-Safe Media Pills**: Compact pills showing each file's type dot, cleaned display name, **Download** button for `Attachment` / `Image` / `Video` (via Amplenote's CORS proxy + `app.saveFile`), and **Copy** button for external `Link` items. **Open** buttons are intentionally omitted because Amplenote's sandboxed iframe blocks `allow-popups`.
  - **Rich Refresh & Caching**: Stores metadata and links only in browser `localStorage` (`ANP_MediaManager_Cache_v1`) with last-refreshed timestamp, **Refresh** (live elapsed timer + summary showing totals, type breakdown, `+added / -removed` delta, duration, and cache status), and **Clear Cache**.
  - **Export & Save as Note**: Export filtered views as **HTML**, **JSON**, **CSV**, **Markdown**, or **Plain Text (`.txt`)** via `app.saveFile` (with anchor fallback), or click **Save as Note** to create a Markdown snapshot note inside Amplenote.
  - **Performance, Guide & Themes**: Instant one-frame theme cycling across 8 themes (`T`), batched pill rendering (`240` per batch with auto-scroll loading), O(1) pill selection (`←` / `→`), debounced search (`/` or `Ctrl+F`), and Help/shortcuts modal (`?` / `h`).
- **`Report!`** — Generates a summary count table note (`MD Media Manager: Report <YYMMDD>_<HHMMSS>`) outputting numeric `0` (not `-`) for empty cells so Amplenote `=sum(below)` / `=sum(above)` formulas evaluate cleanly on every column. Reuses the warm viewer cache when available.
  - **Basic**: Attachments, All Images, Amplenote-hosted Images, Non-Amplenote Images, Amplenote Videos, and External Links.
  - **Advanced - Attachments**: `.xlsx`, `.xls`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.pdf`.
  - **Advanced - Images**: `.jpg/.jpeg`, `.png`, `.gif`, `.bmp`, and `Others`.
  - **Advanced - Videos**: `.mp4`, `.mov`, `.mpg`, `.webm`.
- **`Lists!`** — Generates a collapsible document-style listing note (`MD Media Manager: List <YYMMDD>_<HHMMSS>`) grouped by note and file type, with cleaned labels and clickable links (case-insensitive & query-string safe). Reuses the warm viewer cache when available.
- **`Download!`** — Exports filtered media metadata via `app.saveFile` (with anchor fallback) in **Markdown Table**, **CSV**, **TXT**, **JSON**, or an interactive dark-mode-capable **HTML** viewer. Reuses the warm viewer cache when available and alerts when no matching media items are found.

### Link Option
- **`Download`** — Validates an attachment UUID link and downloads it using Amplenote's CORS proxy + `app.saveFile` (with anchor fallback on older clients).

### Inline Preview Support (Viewer)

| Media / Attachment Type | Extensions | Displayed Automatically? | How / Limit |
|---|---|---|---|
| **Images** | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.bmp`, `.avif` | Yes | `<img>` (attachments fetched via `cors-proxy` + `blob:`, max `15 MB`) |
| **Videos** | `.mp4`, `.webm`, `.mov`, `.ogv` | Yes | `<video controls>` (attachments via `cors-proxy` + `blob:`, max `15 MB`) |
| **Audio** | `.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac` | Yes | `<audio controls>` via `cors-proxy` + `blob:` (max `15 MB`) |
| **Plain Text / Code** | `.txt`, `.md`, `.csv`, `.json`, `.log`, `.xml`, `.yaml`, `.yml` | Yes | `<pre>` via safe `textContent` (max `512 KB`) |
| **PDFs** | `.pdf` | No (sandbox limit) | Chrome blocks nested PDF `<iframe>` inside Amplenote's sandbox — shows Download & Copy URL card |
| **Office / Archives / Other** | `.xlsx`, `.xls`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.zip`, etc. | No | Requires external software — shows Download & Copy URL card |
| **External Links** | `http://`, `https://`, etc. | No | Shows **Copy** icon and metadata card (`Open Note` supported) |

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
- Results are automatically deduplicated by note UUID and sorted alphabetically.
- Code-safe extraction skips video and link patterns inside fenced code blocks (`` ``` `` / `~~~`) and inline backtick code spans, ignores empty Rich Footnote links (`[desc]()`), and captures empty-alt videos (`![](...mp4)`).
- Shared display cleanup strips Amplenote HTML-comment annotations (`<!-- {"cycleColor": ...} -->`), inline HTML tags (`<mark>`, `<span>`, `<b>`, etc.), highlights (`==...==`, `^...^`), inline markdown styles, escaped punctuation, HTML entities, and URL-encoded filenames.
- Every run appends an entry to a persistent `MD Media Manager: Audit` note tagged `-reports/-media-manager` (auto-recreated if deleted).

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

## Documentation

- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Module layout, API contracts, and data flow.
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Architectural rationale and security/reliability principles.
- [SECURITY.md](SECURITY.md) — Security audit history and remediations.
- Latest Jest test run: **62/62 passing across 9 suites**.

## Contributing & License

Contributions and bug reports are welcome via issues or pull requests. See the repository root for license details.
