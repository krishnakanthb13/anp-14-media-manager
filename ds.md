# anp-14-media-manager — Code Audit & Remediation Status (2026-12-27)

Scope: `media-manager.js`, `lib/**`, legacy + full-screen viewer paths, cache, exporters, extraction regexes.
Cross-reference: `amplenote_references/` (App Interface, Actions, Appendices) and `amplenote_help_docs/`.

## Final Verification

| Check | Result |
|---|---|
| Jest (`anp-14-media-manager/test`) | **11 suites / 106 tests passing** (up from 9 / 62) |
| ESLint (`anp-14-media-manager/lib`, `media-manager.js`) | **0 errors / 0 warnings** |
| Build (`node esbuild.js 14`) | **Success** — `build/media-manager.compiled.js` |
| Documentation | `README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md` updated |

**Status summary**: All High (5), Medium (15), and Low (13) findings addressed, plus 1 additional docs-derived finding fixed (audit append semantics). No open critical/high issues remain.

---

## High — All Fixed

| ID | Finding | Status / Fix | Tests |
|---|---|---|---|
| H1 | `Download!` never alerts "No matching media" for MD/CSV (header alone made output non-empty) | **FIXED** (`lib/features/download.js`): tracks `totalItems`; alerts whenever `totalItems === 0` before writing, for every format | `features.test.js` (empty MD export), existing empty JSON test |
| H2 | Viewer Refresh inside scoped embed destroyed scope (`scanNotesMedia(app)` default) | **FIXED** (`lib/features/viewer.js`, `lib/ui/mediaViewerBuilder.js`): `CONFIG.scope` persisted and sent with `refresh` RPC; scoped scans skip cache writes; response marks `scoped`; UI labels "Scoped view (not cached)" | `viewer.test.js` (scoped refresh keeps scope, no global cache write) |
| H3 | `Promise.all` dropped whole note on one API failure | **FIXED** (`lib/api/notesApi.js`, `lib/features/report.js`, `lib/features/download.js`): `Promise.allSettled` with partial recovery; note only fails when all sources reject; wrappers normalize Amplenote's `null` attachment/image results to `[]` per docs | `notesApi.test.js` (partial media retained; all-rejected counted failed) |
| H4 | Link extractor false-positive on `![alt](url)`, truncated paren URLs, titles, `<url>` | **FIXED** (`lib/utils/mediaExtractors.js`): balanced-paren Markdown link parser skips image syntax, handles titles and `<url>`, strips escapes; only `http:`/`https:` links; excludes Amplenote image/note hosts (case-insensitive via `URL`) | `mediaExtractors.test.js` (image syntax, nested parens, titles/angle URLs, schemes, dedupe) |
| H5 | Cached timestamps double-formatted → `Invalid Date` in Lists/Report | **FIXED** (`lib/api/notesApi.js`, `lib/cacheUtils.js`, `lib/ui/mediaViewerBuilder.js`, `lib/utils/dateUtils.js`): raw timestamp strings stored in cache; formatted only at render time; viewer formats display timestamps; `formatDateTime` guards invalid/missing values (returns `""`) | `features.test.js` (cache reuse no Invalid Date), `reportTemplates.test.js`, `dateUtils.test.js`, `cacheUtils.test.js` |

## Medium — All Fixed

| ID | Finding | Status / Fix | Tests |
|---|---|---|---|
| M1 | Attachments without UUID indexed / dedupe collision | **FIXED** (`scanNotesMedia`, `mapAttachmentItems`, `lists.js`): UUID-less attachments skipped at scan/map/list | `notesApi.test.js`, `mediaExtractors.test.js` |
| M2 | Deduplication inconsistent between scanner and legacy exporters | **FIXED** (`dedupeMediaItems` + dedupe in extractors, mappers, report/lists/download) | `mediaExtractors.test.js`, `features.test.js` |
| M3 | Literal `"null"` formats and unescaped Markdown table cells | **FIXED** (`lib/utils/formatters.js`): `escapeMarkdownTableCell`, normalized tags array/join, empty format renders `—` in MD/TXT and `null`/omitted cleanly in JSON | `formatters.test.js` |
| M4 | Cached-link format included query/hash | **FIXED**: shared `formatFromUrl()` used by scan, download cache, list/download extractors | `mediaExtractors.test.js`, `features.test.js` |
| M5 | Image attachment dimensions never shown | **FIXED** (`renderViewerAndInfo`): Dimensions field created before preview; passed to `loadAttachmentPreview` for image attachments | script compiles via `viewer.test.js`; HTML test |
| M6 | `downloadTextFile` revoked object URL synchronously | **FIXED**: delayed revoke (1500 ms) matching viewer helper | `downloadHelper.test.js`, `features.test.js` |
| M7 | Weak filename sanitizer | **FIXED** (`sanitizeDownloadFilename`): control/invalid chars, `..` traversal, leading/trailing dots/spaces, Windows reserved names, 200-char cap preserving extension | `downloadHelper.test.js`, `viewer.test.js` |
| M8 | Embed RPC payloads lacked validation | **FIXED** (`isValidUuid`, safe `assertUUID`, `navigateToNote` encoding, `saveExportFile` filename sanitize, strict attachment UUID checks, `local-` note UUID support per docs) | `viewer.test.js`, `notesApi.test.js` |
| M9 | `openNote` could open blank tab for empty `sanitizeHref` | **FIXED**: compute sanitized href first; toast when unavailable | script compile test |
| M10 | Preview fetch lacked cancellation/size guard, `.ogv` MIME | **FIXED**: `AbortController`, streaming `readResponseLimited` with byte cap, `video/ogg` | script compile test |
| M11 | CORS proxy accepted credentials/ports; viewer skipped allowlist | **FIXED**: proxy builder requires `https:` with no credentials/port; shared constants in `constants.js`; viewer preview validates `CORS_PROXY_HOSTS` via `CONFIG` | `downloadHelper.test.js`, `viewer.test.js` |
| M12 | Legacy HTML export crashed on missing `noteTags`; stale titles | **FIXED**: `noteTags` normalized in formatter and guarded in template; titles updated to Media Manager | `formatters.test.js`, `htmlExportTemplate.test.js` |
| M13 | Report rows unescaped pipes/newlines; raw titles in images/videos | **FIXED** (`reportTemplates.js`): `safeNoteTitle` + `escapeMarkdownTableCell` for all rows and tags | `reportTemplates.test.js` |
| M14 | Legacy cache reuse silent and indefinitely stale | **FIXED**: `schemaVersion: 1`, `CACHE_STALE_AFTER_MS` (24h) freshness check in `groupCachedMediaByNote`, cache timestamp line in Report/Lists output and audit entries for Report/Lists/Download | `cacheUtils.test.js`, `features.test.js` |
| M15 | Date helper edge cases and YYMMDD/doc mismatch | **FIXED**: explicit padded local parts, `HH < 24`, invalid guard; README/docs now state `<YYYYMMDD>_<HHMMSS>` (legacy `YYMMDD` key retained for compatibility) | `dateUtils.test.js` |

## Low — All Addressed

| ID | Finding | Status / Fix |
|---|---|---|
| L1 | Video/link regex restrictions | **FIXED**: video regex allows `?query`/`#fragment`, captures extension separately; link parser uses case-insensitive `URL` host checks and excludes `amplenote.com/notes` too |
| L2 | Non-HTTP schemes collected as Links | **FIXED**: parser accepts only `http:`/`https:` (`mailto:`, `javascript:` ignored) |
| L3 | Dead code (`openMediaItem`, unused `view` config) | **FIXED**: removed dead function and unused config field |
| L4 | Reset Filters incomplete; mobile sidebar backdrop state | **FIXED**: reset clears tag mode/search/tag-search/search bar; `syncSidebarBackdrop()` used on init and toggle |
| L5 | Keyboard shortcuts not modal-aware | **FIXED**: Help/Status modals trap shortcuts; Escape clears focused tag search; arrow selection ignores buttons/selects/links |
| L6 | Status modal stale meta text | **FIXED**: `metaEl.textContent` cleared when no meta; timer cleanup retained |
| L7 | Audit lookup failure aborted logging; failed link downloads unlabeled | **FIXED**: lookup wrapped separately; link download audit now includes `Status` (Downloaded / Anchor fallback / Failed / Error / Invalid UUID) |
| L8 | Unknown `objectType` creates empty output | **FIXED**: allowed option validation in Report/Lists/Download with user alert |
| L9 | Brittle `convertBrackets` | **FIXED**: accepts arbitrary whitespace between adjacent arrays (`/]\s*\[/g`) |
| L10 | Item identity included render index | **FIXED**: stable key `noteUuid|type|url` with occurrence suffix reset per normalization pass |
| L11 | Selection state drift on type filter | **REVIEWED**: `applyFilters` reselects valid first item; confirmed consistent with pills/keyboard; no change required |
| L12 | Minor parsing details (`#` stripping, format from URL) | **FIXED**: shared `extensionFromName`/`formatFromUrl` strip both `?`/`#`; used by scan/mappers/counters |
| L13 | Test coverage gaps | **FIXED**: suite expanded from 62 → 100 tests across 11 suites, adding `downloadHelper.test.js`, `reportTemplates.test.js` and regression tests for H1–H5, M1–M15 |

## Additional Finding From Amplenote Docs — Fixed

### N1. Audit entries were prepended, not appended
- **Where**: `lib/api/auditApi.js`.
- **Docs**: `amplenote_references/app-interface/insertNoteContent.md` — `insertNoteContent` defaults to `atEnd: false` (inserts at the start of the note).
- **Fix**: pass `{ atEnd: true }` so entries append chronologically; lookup errors log a warning and still attempt the append; tests updated/added in `auditApi.test.js`.

## Follow-Up Verification Fixes (2026-12-27)

- **Audit formatting**: Removed stray `)` after `${cacheSuffix}` in `lib/features/report.js` and `lib/features/lists.js` (`features.test.js`).
- **H3 completion (`download.js`)**: Tracked which `Promise.allSettled` slots were actually requested so single-type/two-type exports detect when all requested API calls reject and log the skip warning (`features.test.js`).
- **M14 completion (`cacheUtils.js`)**: `groupCachedMediaByNote` now rejects cached payloads with missing or mismatched `schemaVersion` (`cacheUtils.test.js`).
- **L3 cleanup**: Removed unused `getLinkRegex` from `lib/constants.js` and stale `view: "fullscreen"` option passed to `buildMediaViewerHtml` in `lib/features/viewer.js`.
- **Host matching consistency**: Updated `getVideoRegex()` (`lib/constants.js`) to match `images(?:-dev)?\.amplenote\.com` and updated `splitImagesByHost()` (`lib/utils/mediaExtractors.js`) to check `AMPLENOTE_IMAGES_HOSTS` via case-insensitive `URL` hostname (`mediaExtractors.test.js`).

## Amplenote Format Coverage Update (2026-12-27)

- **Audio support**: Added `AUDIO_FILE_TYPES` (`.aac`, `.mid`, `.m4a`, `.mp3`, `.mpeg`, `.mp4` gated on `audio/` MIME, `.ogg`, `.wav`, `.flac`) in `lib/constants.js`, plus `isAudioAttachment()` and `countAudioByFormat()` in `lib/utils/mediaExtractors.js` (`mediaExtractors.test.js`).
- **MIME preservation**: `scanNotesMedia()` and `groupCachedMediaByNote()` preserve attachment `mime` strings so cache-backed `Report!`, `Lists!`, `Download!`, and viewer preview distinguish audio `.mp4` attachments from video `.mp4`.
- **Attachments & Images**: Added `.json` to `ATTACHMENT_FILE_TYPES` / `countAttachmentsByExtension()` / Attachments report, and `.webp` to `IMAGE_FILE_TYPES` / `countImagesByExtension()` / Images report (`mediaExtractors.test.js`).
- **Report!, Lists!, Download!**: Added `audio` / `all-audio` prompt options, `buildAudioReportHeader/Row/Footer`, `all-audio` list section, and filtered audio export in `runDownload` (`features.test.js`).
- **Viewer preview MIME**: Added `.mpg` (`video/mpeg`) to `PREVIEW_VID_EXTS`, `.mpeg` (`audio/mpeg`) to `PREVIEW_AUDIO_EXTS`, and updated `getAttachmentPreviewKind()` / `getMimeForPreview()` to honor `item.mime` for `audio/` attachments.
- **Viewer UI enhancements**: Added a dedicated **`Audio`** top-bar filter (`data-type="Audio"`, `.t-audio` dot/badge, mutually exclusive with `Attachments` while preserving `type: "Attachment"` in cache), replaced the native `<audio controls>` widget with a full-width theme-native `.audio-player`, added responsive `youtube-nocookie.com/embed/<id>` previews for YouTube links (`parseYouTubeEmbed`), and added a compact **`YouTube`** filter chip beside `#pills-count` (`viewer.test.js`).

## Docs Cross-Reference Notes Applied

- `getNoteAttachments` returns `attachment[] | null` (`app-interface/getNoteAttachments.md`) → wrappers now normalize `null` to `[]`; attachments also expose MIME `type` used as a format fallback (`appendices/types.md`).
- `noteHandle.created`/`updated` are ISO 8601 strings (`appendices/types.md`) → cached raw and formatted at render time.
- Note UUIDs may be `local-` prefixed (`appendices/types.md`) → `isValidUuid` allows optional `local-` prefix for note identifiers; attachment UUIDs stay strict.
- `app.navigate` requires `https://www.amplenote.com/notes` URLs (`app-interface/navigate.md`) → note UUIDs are encoded into the `/notes/<uuid>` path with safe identifier validation.
- `app.insertNoteContent` defaults to prepending → explicit `{ atEnd: true }` (N1).
- Embeds run in isolated iframes and communicate via `window.callAmplenotePlugin`/`onEmbedCall` (`actions/renderEmbed.md`, `actions/onEmbedCall.md`, `appendices/execution-environment.md`) → scoped refresh payload support and UUID validation on RPC boundaries; existing try/catch localStorage handling retained for restricted embed origins.
- `app.saveFile(file: Blob|File, filename)` (`app-interface/saveFile.md`) → filename sanitization applied before host saves.
- `app.getAttachmentURL` CORS note (`app-interface/getAttachmentURL.md`) → continue using `https://plugins.amplenote.com/cors-proxy` with strict allowlist/credential/port checks.

## Quality Improvements Delivered

- Shared media helpers: `extensionFromName`, `extensionFromNameOrMime`, `formatFromUrl`, `dedupeMediaItems`, `escapeMarkdownTableCell`, `isValidUuid`.
- Consistent deduplication and filter behavior across all four consumers.
- Partial scan resilience and consistent failure accounting.
- Safer URL/file handling across API, embed RPC, preview, and export boundaries.
- Schema-versioned, freshness-aware cache with visible data-source timestamps.
- Better accessibility/behavior in the viewer (modal-aware shortcuts, complete filter reset, mobile backdrop sync).
- Repository docs (`README`, `CODE_DOCUMENTATION`, `DESIGN_PHILOSOPHY`, `SECURITY`, `ds.md`) updated with new behavior and verification results.

## Residual / Out-of-Scope Notes

- Root workspace `npm audit` devDependency advisories remain outside `anp-14-media-manager/` and are not bundled.
- `localStorage` availability inside Amplenote's isolated embed iframe remains host-dependent; all access is wrapped in try/catch and degrades gracefully (in-memory cache / no persisted prefs).
- Extensive legacy visual polish (theme specifics, full mobile UX testing) was not re-designed beyond the audited defects.
