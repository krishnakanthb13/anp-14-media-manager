export const AMPLENOTE_IMAGES_PREFIX = "https://images.amplenote.com/";
export const ATTACHMENT_HELP_URL =
  "https://www.amplenote.com/help/attachments#How_can_I_open_the_Manage_Files_view%2C_to_manage_my_attachments%3F";

export const VIDEO_REGEX =
  /!\[([^\]]+)\]\((https:\/\/images\.amplenote\.com\/.*?\.(mp4|mov|mpg|webm))\)/g;

export const LINK_REGEX =
  /\[([^\]]+)\]\((?!attachment:\/\/)(?!https:\/\/images\.amplenote\.com\/)(?!https:\/\/www\.amplenote\.com\/notes\/)(.*?)\)/g;

export const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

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
];

export const IMAGE_FILE_TYPES = [
  { type: "JPG", ext: ".jpg" },
  { type: "JPEG", ext: ".jpeg" },
  { type: "PNG", ext: ".png" },
  { type: "GIF", ext: ".gif" },
  { type: "BMP", ext: ".bmp" },
];

export const VIDEO_FILE_TYPES = [
  { type: "MP4", ext: ".mp4" },
  { type: "MOV", ext: ".mov" },
  { type: "MPG", ext: ".mpg" },
  { type: "WEBM", ext: ".webm" },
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
