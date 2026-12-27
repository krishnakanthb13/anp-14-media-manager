import {
  runDownload,
  runLinkDownload,
  runLists,
  runReport,
} from "./lib/features/index.js";

const plugin = {
  appOption: {
    "Report!": runReport,
    "Lists!": runLists,
    "Download!": runDownload,
  },
  linkOption: {
    Download: runLinkDownload,
  },
};

export default plugin;
