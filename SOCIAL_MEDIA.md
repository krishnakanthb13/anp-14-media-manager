# Social Media Drafts — Amplenote Media Manager

## Released: Media Manager v0.0.27

GitHub Repository: https://github.com/krishnakanthb13/anp-14-media-manager
Install Plugin: https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
YouTube Walkthrough: https://youtu.be/3I0B9QDltJ0

---

### LinkedIn

I just released Amplenote Media Manager v0.0.27 — an open-source plugin that turns scattered attachments, images, videos, audio files, and external links across your Amplenote vault into one fast, searchable dashboard.

If you keep years of notes, finding that one PDF, screenshot, voice memo, or YouTube reference can take way too long. Media Manager solves that with a cache-first Full Screen Viewer right inside Amplenote.

What is new in v0.0.27:
- Interactive Full Screen Viewer with color-coded filter buttons for All, Attachments, Images, Videos, Audio, and Links
- Dedicated Audio tab with a custom theme-native player (play/pause, seek bar, elapsed time, and mute toggle)
- Compact YouTube filter toggle with privacy-enhanced 16:9 inline embeds using youtube-nocookie.com
- Hierarchical tag tree sidebar with FREE, OR, and AND filtering, dynamic counts, and debounced search
- 8 instant-switching themes (4 light, 4 dark) plus keyboard navigation and a built-in Help modal
- Multi-format exports (HTML, JSON, CSV, Markdown, TXT) and one-click Save as Note snapshots
- Upgraded Report!, Lists!, Download!, and link Download commands with warm cache reuse, numeric 0 table cells for clean Amplenote sum formulas, and CORS-proxy safe downloads
- 106/106 passing Jest tests across 11 suites, strict UUID and URL validation, and a fresh esbuild bundle

Source code, release notes, and documentation are live on GitHub:
https://github.com/krishnakanthb13/anp-14-media-manager

Install directly from Amplenote:
https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen

Watch the walkthrough video:
https://youtu.be/3I0B9QDltJ0

#OpenSource #Amplenote #PKM #Productivity #JavaScript #Dev #Update

---

### Twitter/X

Released Media Manager v0.0.27 for Amplenote! 🗂️
Custom Audio player, YouTube embeds, tag tree & 8 themes.

Install: https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
Demo: https://youtu.be/3I0B9QDltJ0
Code: https://github.com/krishnakanthb13/anp-14-media-manager

---

### Bluesky

Released Media Manager v0.0.27 for Amplenote! Cache-first viewer for Attachments, Images, Videos, Audio & Links with custom player, YouTube embeds, tag tree & exports.

Install: https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
Demo: https://youtu.be/3I0B9QDltJ0
#Amplenote

---

### Mastodon

Released Media Manager v0.0.27 for #Amplenote!

Cache-first viewer for Attachments, Images, Videos, Audio & Links:
- Custom Audio player & Audio tab
- Privacy-enhanced YouTube embeds
- `/` tag tree (FREE / OR / AND)
- 8 themes, shortcuts & exports
- Upgraded Report!, Lists!, Download!

Install: https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
Demo: https://youtu.be/3I0B9QDltJ0
Code: https://github.com/krishnakanthb13/anp-14-media-manager #OpenSource #PKM

---

### Reddit

**Suggested Subreddits:** `r/Amplenote`, `r/NoteTaking`, `r/PKM`, `r/Productivity`, `r/javascript`, `r/SideProject`

**Suggested Title:** I built Media Manager v0.0.27 for Amplenote — a cache-first viewer with custom Audio player, YouTube embeds, tag tree filtering, and bulk exports

I just shipped **v0.0.27** of **Amplenote Media Manager**, an open-source plugin for browsing, auditing, and exporting every attachment, image, video, audio file, and external link across your Amplenote notes.

**Why I built it:**
Amplenote makes it easy to drop files, screenshots, audio clips, and links into notes, but there was no single place to browse everything across tags, preview media inline, or export structured reports.

**What you can do with v0.0.27:**
- **Full-Screen Interactive Viewer (`Viewer! (Full Screen)`):** Cache-first dashboard (`localStorage` metadata cache with 24-hour freshness and a live refresh timer showing `+added / -removed` deltas). Color-coded filter buttons split **All / Attachments / Images / Videos / Audio / Links**, plus a compact **YouTube** toggle.
- **Inline Previews:** Images (with dimensions), `<video controls>`, a **theme-native custom audio player** (play/pause, seek, elapsed/duration, mute), privacy-enhanced **YouTube embeds** (`youtube-nocookie.com/embed/...` at 16:9), and plain text/code files (`.txt`, `.md`, `.csv`, `.json`, `.log`, `.xml`, `.yaml`, `.yml`).
- **Tag Tree & Navigation:** Collapsible `/` nested tag sidebar with `FREE` / `OR` / `AND` modes, dynamic counts that hide empty tags, debounced search (`/` or `Ctrl+F`), batched rendering (`240` pills per batch), `←`/`→` navigation, and 8 themes (`T`).
- **Exports & Legacy Commands:** Export filtered views as **HTML**, **JSON**, **CSV**, **Markdown**, or **TXT**, click **Save as Note** for a snapshot table, or run `Report!` (numeric `0` cells so Amplenote `=sum(below)`/`=sum(above)` formulas work cleanly), `Lists!`, `Download!`, and `linkOption.Download`.

**Under the hood (for the devs):**
Modular ES modules bundled with `esbuild` into a single Amplenote-compatible IIFE (`build/media-manager.compiled.js`), `Promise.allSettled` note scanning so one failed call never wipes out other media in the same note, code-safe balanced-parenthesis Markdown link parsing, strict UUID & filename sanitization, and **106/106 passing Jest tests across 11 suites**.

- **Install Plugin:** https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
- **Video Walkthrough:** https://youtu.be/3I0B9QDltJ0
- **Repo & docs:** https://github.com/krishnakanthb13/anp-14-media-manager

Would love any feedback or feature ideas from fellow Amplenote users!
