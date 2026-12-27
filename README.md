# Amplenote Media Manager (`anp-14-media-manager`)

An Amplenote plugin that audits, summarizes, lists, and exports attachments, images, videos, and external links across your notes using tag-based filtering.

## Quick Start

1. Bundle the plugin from the repository root:
   ```powershell
   node esbuild.js 14
   ```
2. Copy the compiled output from `build/media-manager.compiled.js` into a new Amplenote plugin note.
3. Run any of the plugin actions from the Amplenote app menu or via a link context menu.

## Features

### App Options
- **`Report!`** — Generates a summary count table note (`MD Media Manager: Report <YYMMDD>_<HHMMSS>`) with Amplenote `=sum(below)` / `=sum(above)` formulas.
  - **Basic**: Attachments, All Images, Amplenote-hosted Images, Non-Amplenote Images, Amplenote Videos, and External Links.
  - **Advanced - Attachments**: `.xlsx`, `.xls`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.pdf`.
  - **Advanced - Images**: `.jpg/.jpeg`, `.png`, `.gif`, `.bmp`, and `Others`.
  - **Advanced - Videos**: `.mp4`, `.mov`, `.mpg`, `.webm`.
- **`Lists!`** — Generates a collapsible document-style listing note (`MD Media Manager: List <YYMMDD>_<HHMMSS>`) grouped by note and file type, with clickable links.
- **`Download!`** — Exports filtered media metadata directly to your computer in **Markdown Table**, **CSV**, **TXT**, **JSON**, or an interactive dark-mode-capable **HTML** viewer.

### Link Option
- **`Download`** — Validates an attachment UUID link and triggers a direct browser download.

### Tag Filtering & Audit Logging
- Filter using **OR tags** (comma-separated, up to 10), **AND tags** (combined search, up to 10), or leave blank to scan the `^vault` group.
- Results are automatically deduplicated by note UUID and sorted alphabetically.
- Every run appends an entry to a persistent `MD Media Manager: Audit` note tagged `-reports/-media-manager`.

## Configuration

| Setting Key | Purpose |
|---|---|
| `Media_Manager_Audit_UUID [Do not Edit!]` | Stores the UUID of the persistent audit log note (auto-created on first run). |

## Development & Testing

```powershell
# Run unit & regression tests
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-14-media-manager/test" --verbose

# Format & lint
npx prettier --write "anp-14-media-manager/media-manager.js" "anp-14-media-manager/lib/**/*.js"
npx eslint "anp-14-media-manager/media-manager.js" "anp-14-media-manager/lib"

# Bundle
node esbuild.js 14
```

## Documentation

- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Module layout, API contracts, and data flow.
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Architectural rationale and security/reliability principles.
- [SECURITY.md](SECURITY.md) — Security audit history and remediations.
- [Test Report](test/media-manager.test.md) — Latest Jest test results (44/44 passing).

## Contributing & License

Contributions and bug reports are welcome via issues or pull requests. See the repository root for license details.
