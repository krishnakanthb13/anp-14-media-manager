# Design Philosophy — `anp-14-media-manager`

## Core Goal

Give Amplenote users clear visibility and portable export control over every file, image, video, and external link embedded across their notes — without modifying or deleting any user data.

## Architectural Principles

### 1. Clear Side-Effect Boundaries
Business logic (`lib/utils/`, `lib/ui/`) is kept strictly pure with zero dependency on Amplenote's `app` object or browser DOM APIs. Side effects are isolated in `lib/api/`, and `lib/features/` orchestrates between them. This makes core logic straightforward to reason about, refactor, and unit-test without heavy mocking.

### 2. Modularity Without Over-Abstraction
The plugin was extracted from a 1,731-line monolith into focused modules with a 19-line entry point. Subfolders are introduced only where multiple modules share a clear responsibility, keeping navigation fast and predictable.

### 3. Safe by Default on Untrusted Note Content
Notes often contain arbitrary external links, special characters, and user-provided titles. Because the plugin exports data into CSV and standalone HTML files:
- CSV cells neutralize spreadsheet formula prefixes and escape quotes; Markdown table cells escape pipes/newlines and empty formats render cleanly.
- Exported HTML escapes closing script tags, avoids `innerHTML`, and validates link URL protocols (`http:`/`https:`) before opening them.
- The Markdown link parser ignores image syntax, handles balanced parentheses/titles/`<url>`, accepts only `http:`/`https:`, and deduplicates URLs.
- Attachment downloads and embed RPCs validate note/attachment UUIDs (allowing `local-` note UUIDs), filenames are sanitized against traversal/reserved names/length, and the CORS proxy rejects credentials, non-https, and non-default ports.
- Inline previews only proxy allowlisted Amplenote hosts and enforce byte caps while streaming with `AbortController` cancellation.

### 4. Resilient Batch Processing
Scanning dozens or hundreds of notes should never fail silently or abort halfway through because of one cancelled prompt or problematic note:
- Prompt cancellation is checked before destructuring.
- UUID-based queries validate input and log failures clearly; invalid option values are rejected before work starts.
- Per-note reads use `Promise.allSettled` so a single API failure retains partial media; a note is only counted as failed when every source rejects, and per-note errors never crash the batch.
- UUID-less attachments are skipped rather than indexed as broken entries.
- Audit logging is best-effort (lookup failures don't abort logging) and appends with `{ atEnd: true }` per Amplenote's API default, never breaking a completed user action.

### 5. Cache-First, Responsive Performance
Avoid wasted work in batch loops, repeat launches, and large media libraries:
- Both the interactive viewer and legacy commands (`Report!`, `Lists!`, `Download!`) reuse cached metadata when fresh (24h max age, `schemaVersion: 1`; never duplicating binary media files), show the cache refresh timestamp in their output, fall back gracefully on trimmed/degraded quota states, and live-scan when empty or stale. Scoped embeds preserve their scope on Refresh and never overwrite the global cache.
- Theme switches disable transitions for one frame so hundreds of pills snap instantly instead of triggering transition storms.
- Large pill lists render progressively in batches (`240`), use event delegation and O(1) selection updates, isolate layout/paint via CSS containment, and debounce search inputs.
- Batch scans yield to the event loop cooperatively, deduplicate notes by UUID (`Map`), skip markdown fetches when only attachment or image metadata is needed, parallelize independent API reads per note with `Promise.allSettled` for partial recovery, deduplicate media consistently across all consumers, and count media categories in a single pass.

### 6. Honest, Sandbox-Native UX
Amplenote embeds run inside a restricted sandboxed iframe without `allow-popups`, cross-origin attachment access, or nested Chrome PDF rendering:
- Instead of leaving broken **Open** buttons, the UI matches what the sandbox reliably supports: **Download** (via Amplenote's official `cors-proxy` + `app.saveFile`), **Copy** for external links, **Open Note** via `window.callAmplenotePlugin`, and safe inline previews (images, videos, a theme-native custom audio player that avoids Chrome's bright unstyled `<audio controls>` pill, `youtube-nocookie.com` embeds for YouTube links with Copy URL fallback, and plain text/code).
- Display labels are consistently cleaned through a shared `cleanDisplayText()` helper so Amplenote annotations (`<!-- {...} -->`), `<mark>` tags, highlights, entities, and URL-encoding never pollute the UI or reports.
- Reports output numeric `0` instead of `-` so Amplenote's table formulas (`=sum(below)` / `=sum(above)`) always evaluate accurately.
- Type filters (`All`, `Attachments`, `Images`, `Videos`, `Audio`, `Links`) share the same color dots as media pills, keep `Audio` and `Attachments` mutually exclusive without breaking cached `type: "Attachment"` records, and offer a compact **`YouTube`** filter chip beside the item count without cluttering the top bar. Tag counts update dynamically per filter, and zero-count tags are hidden to keep navigation crisp and uncluttered.

### 7. Safety Net Before Release
Every bug fix, security hardening step (no `innerHTML`/`outerHTML`, strict `http:`/`https:` URL sanitization, CSV formula neutralization, code-safe markdown extraction, UUID/filename/proxy validation, inline `<script>` syntax compilation checks), and performance optimization is locked in with targeted Jest tests across happy path, edge cases, error handling, and regressions before bundling. Current suite: **11 suites / 106 tests passing**, `eslint` clean, bundle built via `node esbuild.js 14`.
