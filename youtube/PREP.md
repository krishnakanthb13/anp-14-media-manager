# YouTube Video Preparation (PREP.md)

This document contains packaging metadata, a Gemini 3.8 Flash TTS Director Prompt, a synchronized user walkthrough script, and an optional maintainer overview for the **Media Manager Plugin** (`v0.0.27`) in Amplenote.

- **Published Video:** https://youtu.be/3I0B9QDltJ0
- **Install Plugin:** https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen

---

## 1. Packaging Metadata

### Title Options
*   **Option A (Clear & Direct):** How to Use the Media Manager Plugin in Amplenote
*   **Option B (Benefit-driven):** Find Every File, Image, Video, Audio Clip & Link in Amplenote with Media Manager!

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (#1E1E1E) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (#007AFF) or bold accent color, aligned to the center.
  - The **MEDIA MANAGER** plugin name should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description

🗂️ COMPLETE GUIDE TO THE MEDIA MANAGER PLUGIN FOR AMPLENOTE

A straightforward, fact-based walkthrough of the Media Manager plugin (v0.0.27) for Amplenote. In this video, we cover every user-facing feature—from the cache-first Full Screen Viewer with inline previews, custom Audio player, and YouTube embeds, to tag tree filtering, theme switching, Report!, Lists!, Download!, and single-attachment downloads.

Whether you want to quickly locate an attachment buried in old notes, audit images and audio clips across tags, or export a clean summary list, Media Manager brings all of your note media into one place.

🔗 ESSENTIAL LINKS & RESOURCES
* Install Plugin (Amplenote Marketplace): https://www.amplenote.com/plugins/eE9LqMWqfQ4vhdSnQ2A5JLen
* GitHub Repo: https://github.com/krishnakanthb13/anp-14-media-manager
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

🕒 VIDEO TIMESTAMPS
0:00 - Introduction & Overview
0:31 - Plugin Setting (Audit Note Reference)
1:07 - Viewer! (Full Screen): Filters, Tag Tree & Inline Previews
2:17 - Audio Player, YouTube Embeds & Metadata Card
3:30 - Refresh, Caching, Themes & Keyboard Shortcuts
4:20 - Exports & Save as Note
4:51 - Report! (Count Summary Tables)
5:35 - Lists! (Grouped Media Notes)
6:06 - Download! & Single Link Download
6:49 - Wrap-Up & Resources

📋 FEATURE BREAKDOWN

VIEWER! (FULL SCREEN)
* Type Filter Bar: Switch between All, Attachments, Images, Videos, Audio, and Links with color-coded dots.
* YouTube Toggle: Quickly filter the current view down to YouTube links.
* Hierarchical Tag Tree: Collapsible nested tag sidebar with FREE, OR, and AND filter modes, dynamic counts, and debounced search.
* Inline Previews: Automatic preview for images (with dimensions), videos, audio files via a custom theme-native player, privacy-enhanced YouTube embeds (16:9), and plain text/code attachments. PDFs and Office files show a clean download card.
* Sandbox-Safe Pills: Download button for Attachments, Images, and Videos, and Copy button for external Links, plus Open Note in the metadata card.
* Refresh & Cache: Instant cache-first loading with a Refresh button (live timer and added/removed delta summary) and Clear Cache control.
* Themes & Shortcuts: Cycle through 8 themes (4 light, 4 dark) with T, move between items with arrow keys, search with / or Ctrl+F, and open Help with ? or h.
* Export & Save as Note: Export filtered views as HTML, JSON, CSV, Markdown, or TXT, or create a Markdown snapshot note inside Amplenote.

REPORT!
* Summary Count Tables: Generates a new note with numeric 0 for empty cells so Amplenote sum formulas work cleanly across every column.
* Five Report Modes: Basic (all media types), Advanced Attachments, Advanced Images, Advanced Videos, and Advanced Audio.

LISTS!
* Grouped Link Notes: Generates a collapsible document-style note grouped by note and file type for Attachments, Images, Videos, Audio, or Links.

DOWNLOAD! & LINK OPTION
* Bulk Export: Exports filtered media metadata as Markdown Table, CSV, TXT, JSON, or standalone HTML.
* Single Attachment Download: Link context-menu Download option validates attachment UUIDs and downloads files cleanly.

#Amplenote #PKM #Productivity #NoteTaking #MediaManager #OpenSource

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this block directly in **Google AI Studio** (Speech / Audio generation workspace) with **Gemini 3.8 Flash TTS** or **Gemini 3.8 Flash-Lite TTS**.

> **API caution:** For Gemini API pipelines, do **not** paste the Audio Profile, Scene, or Director's Notes into the transcript `text` field. Configure the persona once using Voice design (`voice_...` ID), pass per-turn delivery via `speech_metadata.style` (for example, `"warm and friendly"` for intro/outro and `"clear and carefully enunciated"` for walkthrough sections), and keep `text` strictly as the verbatim transcript with isolated-line `<long pause>` tags.

```text
AUDIO PROFILE:
Professional, friendly software developer and educator; clear, neutral American accent; calm, articulate, and engaging cadence.

SCENE:
Quiet recording studio, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Keep delivery conversational and factual with no hype. Pause deliberately at every <long pause> marker between sections. Enunciate acronyms and file formats clearly without rushing.

TRANSCRIPT:
Hello everyone! Today we are walking through the Media Manager plugin for Amplenote, version zero point zero point two seven. If you keep attachments, screenshots, videos, audio clips, and external links spread across dozens or hundreds of notes, Media Manager brings all of them together into one searchable view. You can find it through the Amplenote Plugin Marketplace, and in this guide we will cover the plugin setting, the Full Screen Viewer, and the Report, Lists, and Download tools.

<long pause>

First, let us check the single plugin setting. Inside your plugin settings menu, you will see one automatically managed field called Media Manager Audit U-U-I-D, marked Do not Edit. You do not need to change this yourself. Every time you run a Media Manager action, the plugin logs a short entry into a dedicated audit note tagged under reports and media manager, and stores that note's U-U-I-D here so it can keep appending future logs. In short: leave this setting alone and let the plugin manage your activity log automatically.

<long pause>

Moving on to our main feature: Viewer, Full Screen, available right from the Amplenote app menu. When you open it, Media Manager loads straight from your saved browser cache so it feels instant. Across the top, you will find color-coded filter buttons for All, Attachments, Images, Videos, Audio, and Links. Audio files appear under their own Audio tab rather than mixed into Attachments, so your categories stay clean and never overlap. Right beside the item counter, there is also a compact YouTube button that filters any view down to your YouTube links. In short: the top bar lets you slice your entire vault's media by type in a single click.

<long pause>

On the left side, you have a collapsible hierarchical tag tree. Nested tags separated by slashes expand and collapse cleanly, and you can switch between Free, OR, and AND filtering modes. Tag counts update dynamically based on the media type you selected, hiding any tag with zero matching items so the sidebar stays uncluttered. There is also a search bar for quickly narrowing down tags or files. In short: tag filtering adapts live to whatever media category you are browsing.

<long pause>

When you click any file pill, the right-hand preview pane and metadata card update immediately. Images display inline along with their dimensions. Videos play with built-in controls. Audio attachments load inside a full-width, theme-matched custom player with play and pause, a seek bar, elapsed time and duration, and a mute toggle. YouTube links open inside a privacy-enhanced sixteen-by-nine embedded player with timestamp support. Plain text and code attachments such as T-X-T, Markdown, C-S-V, J-S-O-N, log, X-M-L, and Y-A-M-L also preview right inside the viewer. P-D-F documents and Office files like Word, Excel, and PowerPoint cannot be embedded inside Amplenote's sandbox, so they show a clean download and copy U-R-L card instead. Below or beside the preview, the metadata card shows the note name, tags, file format, source host, copyable U-R-L, timestamps, and an Open Note button. Each pill offers a Download button for attachments, images, and videos, or a Copy button for external links. In short: preview supported media right inside the viewer and download or jump to the source note whenever you need.

<long pause>

Let us look at refreshing, themes, and navigation. Because the viewer is cache-first, you will see when your media index was last refreshed. Clicking Refresh rescans your notes with a live elapsed timer and shows a summary of total items, type breakdown, and how many items were added or removed since the last scan. There is also a Clear Cache button if you ever want to start fresh. You can cycle instantly through eight built-in themes, four light and four dark, by pressing T. Move through items with the left and right arrow keys, jump to search with forward slash or Control F, and open the built-in Help and shortcuts dialog with question mark or H. In short: the viewer stays fast on large vaults and responds smoothly to keyboard shortcuts.

<long pause>

When you want to take your filtered view outside the viewer, you can export it directly as H-T-M-L, J-S-O-N, C-S-V, Markdown, or plain text T-X-T. If you prefer to keep a snapshot inside Amplenote, click Save as Note and the plugin creates a new note containing a formatted Markdown table of your currently filtered items and opens it for you. In short: export to five file formats or save any filtered view as a note in one click.

<long pause>

Now let us cover the Report command from the app menu. Report asks you for optional OR tags, optional AND tags, and one of five report types: Basic covering all media types, Advanced Attachments, Advanced Images, Advanced Videos, or Advanced Audio. It generates a new note containing a summary count table. Empty cells use a numeric zero instead of a dash, which means Amplenote's built-in sum formulas calculate cleanly on every column. When your viewer cache is still fresh within twenty-four hours, Report reuses it automatically and notes the cache timestamp at the top. In short: Report creates formula-ready count tables across any tag combination.

<long pause>

Next is the Lists command. Like Report, you pick optional OR or AND tags and choose Attachments, Images, Videos, Audio, or Links. Lists builds a new collapsible, document-style note grouped by note name and file type, with cleaned labels and clickable links for quick browsing. It also reuses your fresh viewer cache automatically when available. In short: Lists turns your filtered media into a clean, grouped reference note.

<long pause>

Finally, we have Download from the app menu, plus the Download link option. The bulk Download command prompts for your OR or AND tags, the media type including an Audio option or Everything, and your export format: Markdown table, C-S-V, T-X-T, J-S-O-N, or a standalone interactive H-T-M-L page. If no matching items are found, it alerts you clearly instead of saving an empty file. And for individual attachment links inside any note, you can open the link menu and click Download to fetch that single attachment directly after checking that it has a valid U-U-I-D. In short: export filtered metadata in bulk or grab a single attachment straight from a note link.

<long pause>

That covers everything in Amplenote Media Manager version zero point zero point two seven. You can find it on the Amplenote Plugin Marketplace, and all links to the GitHub repository, documentation, and my other plugins are in the description below. Thanks for watching!
```

---

## 3. Walkthrough Script (Fact-Based & User-Focused)

### Introduction & Overview
Welcome to the complete walkthrough of **Media Manager (`v0.0.27`)** for Amplenote. If you keep attachments, images, videos, audio clips, and external links spread across dozens or hundreds of notes, Media Manager brings all of them together into one searchable view. You can find it through the Amplenote Plugin Marketplace, and we will walk through the plugin setting, the Full Screen Viewer, and the `Report!`, `Lists!`, and `Download!` tools.

### Settings & Configuration
Media Manager has one automatically managed setting:
- **`Media_Manager_Audit_UUID [Do not Edit!]`**: Stores the UUID of the persistent `MD Media Manager: Audit` note (tagged `-reports/-media-manager`). Every plugin action appends a short log entry to this note automatically. You do not need to edit this setting.

**TL;DR:** Leave this setting untouched—the plugin manages your audit log note automatically.

### `Viewer! (Full Screen)` — Filters & Tag Tree
Launch **`Viewer! (Full Screen)`** from the Amplenote app menu. It opens instantly from your saved browser cache.
- **Type Filter Bar:** Color-coded buttons for **All**, **Attachments**, **Images**, **Videos**, **Audio**, and **Links**. Audio files appear exclusively under **Audio** so categories do not overlap.
- **YouTube Toggle:** A compact **YouTube** button next to the item counter filters any current view down to YouTube links.
- **Hierarchical Tag Tree:** Collapsible `/` nested tags on the left with **FREE**, **OR**, and **AND** filter modes. Counts update live based on your selected media type, hiding zero-count tags, and you can narrow tags or items with the search bar.

**TL;DR:** Slice your entire vault's media by type, YouTube links, and dynamic tag filters in one click.

### `Viewer! (Full Screen)` — Inline Previews, Audio Player, YouTube Embeds & Metadata
Click any media pill to inspect it:
- **Images:** Previewed inline with dimensions.
- **Videos:** Played with built-in `<video>` controls.
- **Audio:** Played in a full-width, theme-matched custom player (play/pause, seek bar, elapsed/duration, mute toggle).
- **YouTube Links:** Embedded in a privacy-enhanced `16:9` player (`youtube-nocookie.com`) with timestamp support.
- **Plain Text & Code Attachments:** `.txt`, `.md`, `.csv`, `.json`, `.log`, `.xml`, `.yaml`, and `.yml` preview inline.
- **PDFs & Office Files:** Display a clean download and copy URL card (Amplenote's sandbox blocks embedded PDFs).
- **Metadata Card & Pills:** Shows note name, tags, format, source/host, copyable URL, timestamps, and **Open Note**. Pills provide **Download** for Attachments, Images, and Videos, or **Copy** for external Links.

**TL;DR:** Preview supported media inline, copy links, download files, or jump straight to the source note.

### `Viewer! (Full Screen)` — Refresh, Cache, Themes & Shortcuts
- **Refresh & Clear Cache:** See the last-refreshed timestamp at a glance. **Refresh** rescans your notes with a live timer and displays totals, type breakdown, and `+added / -removed` deltas. **Clear Cache** resets the saved index.
- **Themes & Shortcuts:** Press `T` to cycle through 8 themes (4 light, 4 dark). Use `←` / `→` to step through pills, `/` or `Ctrl+F` to search, and `?` or `h` to open the Help/shortcuts modal.

**TL;DR:** Cache-first speed with rich refresh summaries, 8 themes, and keyboard navigation.

### `Viewer! (Full Screen)` — Export & Save as Note
- Export any filtered view as **HTML**, **JSON**, **CSV**, **Markdown**, or **TXT**.
- Click **Save as Note** to create a new Amplenote note containing a Markdown snapshot table of the filtered items and open it automatically.

**TL;DR:** Export to five file formats or save your filtered view as a note in one click.

### `Report!` — Summary Count Tables
Run **`Report!`** from the app menu, pick optional OR/AND tags, and choose one of five modes:
- **Basic** (all media types)
- **Advanced - Attachments** (`.xlsx`, `.xls`, `.docx`, `.doc`, `.pptx`, `.ppt`, `.pdf`, `.json`)
- **Advanced - Images** (`.jpg/.jpeg`, `.png`, `.gif`, `.bmp`, `.webp`, `Others`)
- **Advanced - Videos** (`.mp4`, `.mov`, `.mpg`, `.webm`)
- **Advanced - Audio** (`.aac`, `.mid`, `.m4a`, `.mp3`, `.mpeg`, `.mp4` with audio MIME, `.ogg`, `.wav`, `.flac`)

Empty cells render as numeric `0` so Amplenote `=sum(below)` and `=sum(above)` formulas evaluate cleanly. When your viewer cache is fresh (within 24 hours), `Report!` reuses it automatically and notes the cache timestamp.

**TL;DR:** Formula-ready summary count tables across any tag combination.

### `Lists!` — Grouped Reference Notes
Run **`Lists!`** from the app menu, select optional OR/AND tags, and pick **Attachments**, **Images**, **Videos**, **Audio**, or **Links**. It creates a collapsible, document-style note grouped by note and file type with cleaned labels and clickable links, reusing a fresh viewer cache when available.

**TL;DR:** Turn filtered media into a clean, grouped reference note.

### `Download!` & `linkOption.Download`
- **`Download!` (App Menu):** Select optional OR/AND tags, object type (Attachments, Images, Videos, Audio, Links, or Everything), and export format (Markdown Table, CSV, TXT, JSON, or standalone HTML). Alerts clearly if no matching items exist.
- **`Download` (Link Context Menu):** On any attachment link in a note, click **Download** to validate the attachment UUID and download the file directly.

**TL;DR:** Bulk-export filtered media metadata or download a single attachment straight from a link.

### Conclusion & Wrap-Up
That wraps up **Amplenote Media Manager `v0.0.27`**. Check out the plugin on the Amplenote Plugin Marketplace, and find the GitHub repository, documentation, and my other plugins linked in the description. Thanks for watching!

---

## 4. Optional: Maintainer Code Walkthrough

For contributors and maintainers working on `anp-14-media-manager`:
- **Entry Point (`media-manager.js`):** Exports `appOption`, `linkOption`, `renderEmbed`, and `onEmbedCall`.
- **Module Layout (`lib/`):**
  - `lib/constants.js` — Extension/MIME tables, prompt configs, cache keys, theme presets, and CORS proxy host allowlist.
  - `lib/api/` — `notesApi.js` (cooperative batched scanning with `Promise.allSettled`, strict UUID validation supporting `local-` note UUIDs), `auditApi.js` (persistent audit note append with recreate-on-missing), and `downloadHelper.js` (CORS proxy allowlist + filename sanitization + `app.saveFile`).
  - `lib/features/` — `viewer.js`, `report.js`, `lists.js`, `download.js`, `linkDownload.js`.
  - `lib/ui/` — `mediaViewerBuilder.js` (self-contained interactive HTML viewer), `reportTemplates.js`, `htmlExportTemplate.js`.
  - `lib/utils/` — `mediaExtractors.js` (code-safe balanced-parenthesis Markdown link parser and extension/MIME counters), `formatters.js` (`cleanDisplayText`, CSV formula neutralization, Markdown escaping), `cacheUtils.js` (`schemaVersion: 1`, `QuotaExceededError` trimmed fallback, 24-hour staleness check), `dateUtils.js`.
- **Build & Bundle:** Run `node esbuild.js 14` from the repository root to produce the Amplenote-compatible IIFE at `build/media-manager.compiled.js` (`209,941` bytes / `205.02 KB`).
- **Tests:** Run `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-14-media-manager/test"` — currently **106/106 passing across 11 suites**.
