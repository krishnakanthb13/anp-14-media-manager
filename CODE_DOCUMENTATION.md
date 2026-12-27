# Code Documentation — `anp-14-media-manager`

## Architecture Overview

The plugin follows a layered ESM structure bundled by `esbuild.js` into a single Amplenote-compatible IIFE at `build/media-manager.compiled.js`.

```text
anp-14-media-manager/
├── media-manager.js              # Entry point: exports { appOption, linkOption }
├── lib/
│   ├── constants.js              # Regexes, file types, tags, messages, prompt schemas
│   ├── utils/                    # Pure functions (no app.* or DOM side effects)
│   │   ├── index.js
│   │   ├── dateUtils.js          # getCurrentDateTime(), formatDateTime()
│   │   ├── mediaExtractors.js    # Regex extraction, host split, single-pass counters, mappers
│   │   └── formatters.js         # convertBrackets(), sanitizeCsvCell(), download formatters
│   ├── ui/                       # Pure string/HTML builders
│   │   ├── reportTemplates.js    # Markdown headers/rows/footers for Report! & Lists!
│   │   └── htmlExportTemplate.js # Standalone HTML export with dark mode & filters
│   ├── api/                      # Side-effect boundary (Amplenote app.* & DOM downloads)
│   │   ├── index.js
│   │   ├── notesApi.js           # Filtering, UUID validation, note/media wrappers
│   │   ├── auditApi.js           # Persistent audit note creation & append
│   │   └── downloadHelper.js     # Blob download (with URL.revokeObjectURL) & anchor trigger
│   └── features/                 # Command orchestrators
│       ├── index.js
│       ├── report.js             # appOption["Report!"]
│       ├── lists.js              # appOption["Lists!"]
│       ├── download.js           # appOption["Download!"]
│       └── linkDownload.js       # linkOption["Download"]
└── test/                         # Jest ESM suites + .log/.txt/.md reports
```

## Key Flows

### 1. Note Selection (`lib/api/notesApi.js`)
- `fetchFilteredNotes(app, tagNamesOr, tagNamesAnd)` splits OR tags, queries `app.filterNotes` per tag and/or combined AND tag (defaulting to `{ group: "^vault" }` when empty), deduplicates via a `Map` keyed by `note.uuid`, and sorts case-insensitively by `note.name`.
- All UUID-based API calls validate non-empty string input via `assertUUID()` and wrap calls in `try/catch` with contextual `console.error` logging.

### 2. Media Extraction & Counting (`lib/utils/mediaExtractors.js`)
- **Videos**: Matched against `VIDEO_REGEX` (`https://images.amplenote.com/.*?\.(mp4|mov|mpg|webm)`).
- **External Links**: Matched against `LINK_REGEX`, excluding `attachment://`, `https://images.amplenote.com/`, and `https://www.amplenote.com/notes/`.
- **Single-Pass Grouping**: `countAttachmentsByExtension()`, `countImagesByExtension()`, and `countVideosByFormat()` iterate once per array. `countVideosByFormat()` guards against prototype keys via `Object.prototype.hasOwnProperty.call`.

### 3. Feature Handlers (`lib/features/`)
- Each handler checks `if (!result)` **before** destructuring `app.prompt()` output.
- Per-note errors are caught and logged with `console.warn` so a single unreadable note cannot abort the entire report.
- `runReport()` (`basic`) fetches content, attachments, and images concurrently via `Promise.all`.
- `runDownload()` fetches markdown content only when `all-videos`, `all-links`, or `everything` is selected.
- Report/list/download outputs are assembled using array buffers and `.join("")`.

### 4. Export & Security (`lib/utils/formatters.js`, `lib/ui/htmlExportTemplate.js`)
- **CSV**: `sanitizeCsvCell()` escapes `"` as `""` and prefixes formula-triggering characters (`=`, `+`, `-`, `@`, `\t`, `\r`) with `'`.
- **HTML**: Embeds JSON with `</` escaped as `<\/` (defaulting empty data to `[]`), clears DOM nodes with `replaceChildren()`, uses CSS `:root` / `body.dark-mode` tokens with `:hover` states, and restricts `window.open()` to `http:` / `https:` with `'noopener,noreferrer'`.
- **Blob Cleanup**: `downloadTextFile()` calls `URL.revokeObjectURL()` immediately after triggering download.

### 5. Audit Logging (`lib/api/auditApi.js`)
- Reads `app.settings["Media_Manager_Audit_UUID [Do not Edit!]"]`. If absent, creates `MD Media Manager: Audit` tagged `-reports/-media-manager` and persists its UUID.
- Errors during audit logging are caught and logged so completed reports/downloads are unaffected.

## Testing

Jest runs in ESM mode (`NODE_OPTIONS="--experimental-vm-modules"`). All 7 suites (44 tests) cover happy paths, edge cases, error handling, and security/performance regressions. See [test/media-manager.test.md](test/media-manager.test.md).
