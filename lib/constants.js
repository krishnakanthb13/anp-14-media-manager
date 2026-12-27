export const AMPLENOTE_IMAGES_PREFIX = "https://images.amplenote.com/";
export const AMPLENOTE_IMAGES_HOSTS = ["images.amplenote.com", "images-dev.amplenote.com"];
export const ATTACHMENT_HELP_URL =
  "https://www.amplenote.com/help/attachments#How_can_I_open_the_Manage_Files_view%2C_to_manage_my_attachments%3F";

export const CORS_PROXY_URL = "https://plugins.amplenote.com/cors-proxy";
export const CORS_PROXY_HOSTS = new Set([
  "images.amplenote.com",
  "images-dev.amplenote.com",
  "www.amplenote.com",
  "public.amplenote.com",
  "ample-attachments.s3.us-west-2.amazonaws.com",
  "ample-attachments-dev.s3.us-west-2.amazonaws.com",
]);

export const getVideoRegex = () =>
  /!\[([^\]]*)\]\((https:\/\/images(?:-dev)?\.amplenote\.com\/[^)\s]*?\.(mp4|mov|mpg|webm)(?:[?#][^)\s]*)?)\)/gi;

export const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const NOTE_UUID_REGEX =
  /^(?:local-)?[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const SCAN_BATCH_SIZE = 10;

export const CACHE_STALE_AFTER_MS = 24 * 60 * 60 * 1000;

// Browser localStorage cache keys
export const CACHE_KEYS = {
  MEDIA_DATA: "ANP_MediaManager_Cache_v1",
  THEME: "ANP_MediaManager_Theme_v1",
  PREFS: "ANP_MediaManager_Prefs_v1",
};

// 8 curated themes (4 light + 4 dark) matching anp-08-gallery
export const THEMES = [
  { id: "light", name: "Clean Daylight", icon: "☀️", type: "light" },
  { id: "sepia", name: "Sepia Parchment", icon: "📜", type: "light" },
  { id: "matcha", name: "Matcha Latte", icon: "🍵", type: "light" },
  { id: "nord-light", name: "Nord Frost", icon: "🧊", type: "light" },
  { id: "midnight", name: "Midnight Slate", icon: "🌌", type: "dark" },
  { id: "nord", name: "Nord Arctic", icon: "❄️", type: "dark" },
  { id: "dracula", name: "Dracula Neo", icon: "🧛", type: "dark" },
  { id: "emerald", name: "Emerald Forest", icon: "🌲", type: "dark" },
];

export const HORIZONTAL_LINE = `

---

`;

export const REPORT_TAG = ["-reports/-media-manager"];
export const AUDIT_NOTE_NAME = "MD Media Manager: Audit";
export const AUDIT_SETTING_KEY = "Media_Manager_Audit_UUID [Do not Edit!]";

export const CANCEL_MESSAGE = "Operation has been cancelled. Tata! Bye Bye! Cya!";
export const MISSING_SELECTION_MESSAGE =
  "Note: Select any one of the Object type and Formatting";

export const ATTACHMENT_FILE_TYPES = [
  { type: "XLSX", ext: ".xlsx" },
  { type: "XLS", ext: ".xls" },
  { type: "DOCX", ext: ".docx" },
  { type: "DOC", ext: ".doc" },
  { type: "PPTX", ext: ".pptx" },
  { type: "PPT", ext: ".ppt" },
  { type: "PDF", ext: ".pdf" },
  { type: "JSON", ext: ".json" },
];

export const IMAGE_FILE_TYPES = [
  { type: "JPG", ext: ".jpg" },
  { type: "JPEG", ext: ".jpeg" },
  { type: "PNG", ext: ".png" },
  { type: "GIF", ext: ".gif" },
  { type: "BMP", ext: ".bmp" },
  { type: "WEBP", ext: ".webp" },
];

export const VIDEO_FILE_TYPES = [
  { type: "MP4", ext: ".mp4" },
  { type: "MOV", ext: ".mov" },
  { type: "MPG", ext: ".mpg" },
  { type: "WEBM", ext: ".webm" },
];

export const AUDIO_FILE_TYPES = [
  { type: "AAC", ext: ".aac" },
  { type: "MID", ext: ".mid" },
  { type: "M4A", ext: ".m4a" },
  { type: "MP3", ext: ".mp3" },
  { type: "MPEG", ext: ".mpeg" },
  { type: "MP4", ext: ".mp4", requiresAudioMime: true },
  { type: "OGG", ext: ".ogg" },
  { type: "WAV", ext: ".wav" },
  { type: "FLAC", ext: ".flac" },
];

const TAG_INPUTS = [
  {
    label: "Select Tags [OR] (Each tag is searched separately)",
    type: "tags",
    limit: 10,
    placeholder: "Enter tag/'s' (Max 10)",
  },
  {
    label: "Select Tags [AND] (Combined tag is searched)",
    type: "tags",
    limit: 10,
    placeholder: "Enter tag/'s' (Max 10)",
  },
];

export const REPORT_PROMPT_CONFIG = {
  title: "Select Details on which you want to your Report on.",
  options: {
    inputs: [
      ...TAG_INPUTS,
      {
        label: "Select the Object Type (Mandatory)",
        type: "radio",
        options: [
          { label: "Basic - All MD []() Formats", value: "basic" },
          { label: "Advanced - Attachments", value: "attachments" },
          { label: "Advanced - Images", value: "amplenote-images" },
          { label: "Advanced - Videos", value: "amplenote-videos" },
          { label: "Advanced - Audio", value: "audio" },
        ],
      },
    ],
  },
};

export const LIST_PROMPT_CONFIG = {
  title: "Select Details on which you want to Report on.",
  options: {
    inputs: [
      ...TAG_INPUTS,
      {
        label: "Select the Object Type",
        type: "radio",
        options: [
          { label: "Attachments", value: "all-attachments" },
          { label: "Images", value: "all-images" },
          { label: "Videos", value: "all-videos" },
          { label: "Audio", value: "all-audio" },
          { label: "Links", value: "all-links" },
        ],
      },
    ],
  },
};

export const DOWNLOAD_PROMPT_CONFIG = {
  title: "Select Details on which you want to Report on.",
  options: {
    inputs: [
      ...TAG_INPUTS,
      {
        label: "Select the Object Type",
        type: "radio",
        options: [
          { label: "Attachments", value: "all-attachments" },
          { label: "Images", value: "all-images" },
          { label: "Videos", value: "all-videos" },
          { label: "Audio", value: "all-audio" },
          { label: "Links", value: "all-links" },
          { label: "All the above", value: "everything" },
        ],
      },
      {
        label: "Select the Download Format",
        type: "radio",
        options: [
          { label: "Download as markdown Table", value: "download_md" },
          { label: "Download as CSV", value: "download_csv" },
          { label: "Download as TXT", value: "download_txt" },
          { label: "Download as JSON", value: "download_json" },
          { label: "Download as HTML", value: "download_html" },
        ],
      },
    ],
  },
};
