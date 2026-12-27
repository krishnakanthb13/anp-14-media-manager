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

### 5. Lightweight Performance
Avoid wasted work in batch loops: deduplicate notes by UUID (`Map`), skip markdown fetches when only attachment or image metadata is needed, parallelize independent API reads per note (`Promise.all`), count media categories in a single pass, and release Blob object URLs after downloads.

### 6. Safety Net Before Release
Every bug fix, security hardening step, and optimization is locked in with targeted Jest tests across happy path, edge cases, error handling, and regressions before bundling.
