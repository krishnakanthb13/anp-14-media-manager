anp-14-media-manager
- Add a full screen viewer option in appOption
- left panel tags - similar to anp-08-gallery
- the main dashboard should act like a viewer for the selected file
- also add a download option or button or icon for each file
- show an info card for each media file - what ever details you can find on it 
- the details can be something like note name, tags, format, url
- also use info tool from anp-08-gallery for more details
- see if you can make any improvements to the existing legacy codebase as well
- add similar caching of the links and their details accordingly
- with their respective time and info popup - similar to anp-08-gallery, just that show the media files as pills with their name and button to open and one button to download them - keep it as simple as possible
- i want the embed with similar features as the anp-08-gallery but for every media elements which are considered in legacy


---

## Implementation Summary (2026-12-27)

### New Features Added
- **Full-Screen Viewer (`appOption`) & Embed Hooks (`media-manager.js`, `lib/features/viewer.js`)**
  - Added `"Viewer! (Full Screen)"` to `appOption`, plus `renderEmbed` and `onEmbedCall`.
  - Cache-first embed loading with RPC actions: `refresh`, `clearCache`, `openNote`, and `getAttachmentUrl`.
- **Interactive Media Manager Viewer (`lib/ui/mediaViewerBuilder.js`)**
  - **All legacy media types supported:** Attachments, Images, Videos, and Links with toolbar type filters (`All`, `Attachments`, `Images`, `Videos`, `Links`).
  - **Left panel Tag Tree:** Collapsible hierarchical `/` nested tags with `FREE` / `OR` / `AND` modes, tag search, clear button, live counts, and `(Untagged)`.
  - **Main viewer stage:** Inline preview for Images (with natural dimensions), `<video controls>` playback for Videos, and quick action cards for Attachments & Links.
  - **Info card:** Displays note name, tags, format, source/host, copyable URL, image dimensions, created/updated timestamps, and `Open`, `Download`, `Copy URL`, and `Open Note` actions.
  - **Simple media pills:** Each media item renders as a compact pill with its type indicator, name, **Open** button, and **Download** button; clicking a pill loads it into the main viewer and info card.
  - **Info / Help modal & Status popup:** Adapted from `anp-08-gallery` with keyboard shortcuts (`/`, `Ctrl+F`, `Esc`, `T`, `←`/`→`, `?`/`h`), 8 cycling themes, client-side Export (`HTML`, `JSON`, `CSV`, `Markdown`), footer cache timestamp, and Refresh / Clear Cache status dialog.
- **Caching & Unified Scanner (`lib/utils/cacheUtils.js`, `lib/api/notesApi.js`, `lib/constants.js`)**
  - Added in-memory + `localStorage` caching (`ANP_MediaManager_Cache_v1`) with `refreshedAt` timestamp, note/failure counts, and `QuotaExceededError` trimmed fallback (`degraded: true`).
  - Added `scanNotesMedia` and `openFullScreenViewer` covering all 4 legacy media types with batch yielding and deduplication.
  - Added `CACHE_KEYS`, `THEMES`, `SCAN_BATCH_SIZE`, `getVideoRegex`, and `getLinkRegex`.

### Legacy Codebase Improvements
- Fixed `fetchFilteredNotes` (`lib/api/notesApi.js`) to properly intersect `AND` tags and normalize array/comma-separated tag inputs.
- Added `stripCodeContent` (`lib/utils/mediaExtractors.js`) so fenced code blocks and inline code spans do not pollute extracted videos or links.
- Made extension/format checks case-insensitive and query-string-safe (`lib/utils/mediaExtractors.js`, `lib/features/lists.js`).
- Added stored audit UUID check via `app.findNote` (when available) before inserting in `lib/api/auditApi.js`.

### Verification
- Added unit tests: `test/cacheUtils.test.js` and `test/viewer.test.js`.
- `npm test -- anp-14-media-manager`: **9 suites passed, 56 tests passed**.
- `node esbuild.js 14`: built `build/media-manager.compiled.js` cleanly.
