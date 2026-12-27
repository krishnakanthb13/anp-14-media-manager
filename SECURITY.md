# Security Audit — anp-14-media-manager
**Date**: 2026-12-27 (Warning Remediation)
**Auditor**: Agent

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 |
| 🟡 Warning | 1 (root devDependencies only — out of plugin scope) |
| 🟢 Passed | 7 |

## Findings

### 🔴 Critical
- None remaining.

### 🟡 Warning
- **Root workspace `npm audit` advisories (devDependencies only)**: `0 critical`, `4 high` (`jsdom`, `parse5`, `jest-environment-jsdom`, `@types/jsdom`), `1 moderate` (`semver`). These reside in the root workspace `package.json` outside `anp-14-media-manager/` and are not bundled into `build/media-manager.compiled.js`.

### 🟢 Passed (Newly Resolved)
- **CSV Formula Injection (`lib/utils/formatters.js`)**: Added `sanitizeCsvCell()` to escape double quotes (`""`) and prefix cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'`. Applied to every CSV column in `formatDownloadEntries()`.
- **`innerHTML = ''` removed (`lib/ui/htmlExportTemplate.js`)**: Replaced all 3 occurrences with `.replaceChildren()`. Re-scan confirmed 0 `innerHTML` hits across plugin source.

---

# Security Audit — anp-14-media-manager (Initial)
**Date**: 2026-12-27
**Auditor**: Agent

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 remaining (1 found and fixed) |
| 🟡 Warning | 3 |
| 🟢 Passed | 5 |

## Findings

### 🔴 Critical (Resolved)
- **Unsafe `window.open()` with unvalidated URL scheme (`lib/ui/htmlExportTemplate.js`)**:
  - Previously called `window.open(link.linkURL, '_blank')` directly on markdown-extracted URLs without validating protocol or passing `noopener,noreferrer`. A note containing a `javascript:` link could execute arbitrary script in the exported HTML report.
  - **Fix applied**: Parsed with `new URL(link.linkURL)`, restricted strictly to `http:` and `https:` protocols, and passed `'noopener,noreferrer'`. Verified via source scan and `node esbuild.js 14`.

### 🟡 Warning
- **Potential CSV Formula Injection (`lib/utils/formatters.js`)**: Note/link names starting with `=`, `+`, `-`, or `@` are written verbatim into CSV output. Not auto-fixed (would alter CSV cell formatting); confirm if you want leading quote/prefix neutralization.
- **`innerHTML = ''` usage (`lib/ui/htmlExportTemplate.js`, lines 161, 162, 192)**: Used solely to clear containers with an empty string; all dynamic values use `textContent`. Low risk — could optionally be switched to `replaceChildren()`.
- **Root workspace `npm audit` advisories (devDependencies only)**: `0 critical`, `4 high` (`jsdom`, `parse5`, `jest-environment-jsdom`, `@types/jsdom`), `1 moderate` (`semver`). None of these packages are bundled into `anp-14-media-manager/build/media-manager.compiled.js`.

### 🟢 Passed
- No hardcoded secrets, API keys, passwords, or tokens found in plugin source.
- No `eval()`, `new Function()`, `document.write()`, `outerHTML`, or `dangerouslySetInnerHTML` usage.
- Inline `<script>` JSON embedding escapes `</` sequences (`<\/`) and defaults empty results to `[]`.
- All Amplenote note/attachment UUID calls validate non-empty string input via `assertUUID()`.
- Attachment downloads validate UUID format against `UUID_REGEX` before calling `app.getAttachmentURL()`, and Blob URLs are revoked via `URL.revokeObjectURL()`.
