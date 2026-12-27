/**
 * Amplenote Media Manager (`anp-14-media-manager`)
 *
 * Interactively views, caches, audits, summarizes, lists, and exports
 * attachments, images, videos, audio, and external links across Amplenote
 * notes using tag-based filtering.
 *
 * Entry points:
 * - `appOption`: Full-screen viewer, summary report, grouped lists, bulk export.
 * - `linkOption`: Single-attachment download by UUID.
 * - `renderEmbed` / `onEmbedCall`: Interactive viewer HTML and RPC bridge.
 */
import {
  handleMediaEmbedCall,
  openMediaViewerFullScreen,
  renderMediaEmbed,
  runDownload,
  runLinkDownload,
  runLists,
  runReport,
} from "./lib/features/index.js";

const plugin = {
  appOption: {
    "Viewer! (Full Screen)": openMediaViewerFullScreen,
    "Report!": runReport,
    "Lists!": runLists,
    "Download!": runDownload,
  },
  linkOption: {
    Download: runLinkDownload,
  },
  renderEmbed: renderMediaEmbed,
  onEmbedCall: handleMediaEmbedCall,
};

export default plugin;
