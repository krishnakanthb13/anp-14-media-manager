# Test Report — media-manager (`anp-14-media-manager`)

**Date**: 2026-12-27

| Metric | Result |
|:---|:---|
| Total test suites | 7 ✅ |
| Total tests | 44 |
| Passed | 44 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Execution Time | 11.54 s |
| Confidence Score | 9/10 |
| Regression Coverage | Yes |

## Test Suites

| Suite | Status | Tests | Coverage Focus |
|:---|:---|:---|:---|
| `test/dateUtils.test.js` | ✅ PASS | 4 | Happy path & edge cases (`0`, invalid date) |
| `test/mediaExtractors.test.js` | ✅ PASS | 11 | Regex extraction, host split, single-pass counters, mappers |
| `test/formatters.test.js` | ✅ PASS | 11 | MD/CSV/TXT/JSON formatting, empty/unknown edges, **CSV formula injection regression** |
| `test/htmlExportTemplate.test.js` | ✅ PASS | 5 | Array merge, empty fallback `[]`, `</script>` escape, `replaceChildren()`, `window.open` allowlist + `noopener,noreferrer` |
| `test/notesApi.test.js` | ✅ PASS | 4 | `^vault` default, sorting, **UUID `Map` deduplication regression**, `assertUUID` errors, error propagation |
| `test/auditApi.test.js` | ✅ PASS | 3 | Existing UUID reuse, audit note creation + setting save, graceful error logging |
| `test/features.test.js` | ✅ PASS | 6 | Entry shape, **prompt cancel regression**, missing selection, **conditional markdown fetch + `revokeObjectURL`**, `linkOption.Download` |

## Regression Verification Notes
- **Prompt cancellation**: `Report!`, `Lists!`, and `Download!` safely alert `CANCEL_MESSAGE` without throwing when `app.prompt()` returns `null`.
- **Deduplication**: Notes matched by both OR and AND tag filters are deduplicated by `note.uuid` instead of object reference.
- **CSV Formula Injection**: Values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` are prefixed with `'` and embedded `"` characters are escaped as `""`.
- **HTML Export Hardening**: Empty input renders `const data = [];`, `</` is escaped as `<\/`, container clears use `replaceChildren()`, and `window.open()` allows only `http:`/`https:` with `noopener,noreferrer`.
- **Performance & Memory**: `runDownload()` skips `getNoteContent` when only attachments are selected, and `downloadTextFile()` revokes its Blob object URL.

## Artifacts
- Raw Jest log: [`media-manager.test.log`](media-manager.test.log)
- Plaintext summary: [`media-manager.test.txt`](media-manager.test.txt)
- Markdown report: [`media-manager.test.md`](media-manager.test.md)
