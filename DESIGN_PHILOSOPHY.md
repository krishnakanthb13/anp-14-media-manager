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
- CSV cells neutralize spreadsheet formula prefixes and escape quotes.
- Exported HTML escapes closing script tags, avoids `innerHTML`, and validates link URL protocols (`http:`/`https:`) before opening them.
- Attachment downloads validate UUID format before invoking Amplenote APIs.

### 4. Resilient Batch Processing
Scanning dozens or hundreds of notes should never fail silently or abort halfway through because of one cancelled prompt or problematic note:
- Prompt cancellation is checked before destructuring.
- UUID-based queries validate input and log failures clearly.
- Per-note errors are logged and skipped rather than crashing the batch.
- Audit logging is best-effort and never breaks a completed user action.

### 5. Cache-First, Responsive Performance
Avoid wasted work in batch loops, repeat launches, and large media libraries:
- Both the interactive viewer and legacy commands (`Report!`, `Lists!`, `Download!`) reuse cached metadata when warm (never duplicating binary media files), with graceful trimmed fallback on quota limits and live-scan fallback when empty.
- Theme switches disable transitions for one frame so hundreds of pills snap instantly instead of triggering transition storms.
- Large pill lists render progressively in batches (`240`), use event delegation and O(1) selection updates, isolate layout/paint via CSS containment, and debounce search inputs.
- Batch scans yield to the event loop cooperatively, deduplicate notes by UUID (`Map`), skip markdown fetches when only attachment or image metadata is needed, parallelize independent API reads per note (`Promise.all`), and count media categories in a single pass.

### 6. Honest, Sandbox-Native UX
Amplenote embeds run inside a restricted sandboxed iframe without `allow-popups`, cross-origin attachment access, or nested Chrome PDF rendering:
- Instead of leaving broken **Open** buttons, the UI matches what the sandbox reliably supports: **Download** (via Amplenote's official `cors-proxy` + `app.saveFile`), **Copy** for external links, **Open Note** via `window.callAmplenotePlugin`, and safe inline previews (images, videos, audio, and plain text/code).
- Display labels are consistently cleaned through a shared `cleanDisplayText()` helper so Amplenote annotations (`<!-- {...} -->`), `<mark>` tags, highlights, entities, and URL-encoding never pollute the UI or reports.
- Reports output numeric `0` instead of `-` so Amplenote's table formulas (`=sum(below)` / `=sum(above)`) always evaluate accurately.
- Type filters share the same color dots as media pills, tag counts update dynamically per type, and zero-count tags are hidden to keep navigation crisp and uncluttered.

### 7. Safety Net Before Release
Every bug fix, security hardening step (no `innerHTML`/`outerHTML`, strict `http:`/`https:` URL sanitization, CSV formula neutralization, code-safe markdown extraction, inline `<script>` syntax compilation checks), and performance optimization is locked in with targeted Jest tests across happy path, edge cases, error handling, and regressions before bundling.
