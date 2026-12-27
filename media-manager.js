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
