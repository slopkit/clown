import type { ReactElement } from "react";

type P = { class?: string };

const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const IconSend = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);
export const IconStop = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);
export const IconChevron = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
export const IconSearch = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M20 20l-4-4" />
  </svg>
);
export const IconFile = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M7 3h7l4 4v14H7z" />
    <path d="M14 3v4h4" />
  </svg>
);
export const IconPaperclip = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M20 11.5l-7.8 7.8a4.5 4.5 0 1 1-6.4-6.4l8-8a3 3 0 1 1 4.2 4.2l-8 8a1.5 1.5 0 1 1-2.1-2.1l7.1-7.1" />
  </svg>
);
export const IconEdit = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 20h4l10-10-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </svg>
);
export const IconTerminal = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 9l3 3-3 3M13 15h4" />
  </svg>
);
export const IconPlan = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M5 7h14M5 12h14M5 17h9" />
  </svg>
);
export const IconCheck = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M5 12l5 5 9-11" />
  </svg>
);
export const IconQueue = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);
export const IconSplit = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M12 4v16" />
  </svg>
);
export const IconUnified = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M8 9h8M8 14h5" />
  </svg>
);
export const IconFold = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />
  </svg>
);
export const IconUnfold = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M8 4l4 4 4-4M8 20l4-4 4 4" />
  </svg>
);
export const IconTree = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M5 4v16M5 9h6M11 9v11M5 15h6" />
    <circle cx="17" cy="9" r="2" />
    <circle cx="17" cy="15" r="2" />
  </svg>
);
export const IconChat = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 5h16v11H8l-4 4z" />
  </svg>
);
export const IconLayers = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />
  </svg>
);
export const IconGit = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="6" cy="6" r="2.4" />
    <circle cx="6" cy="18" r="2.4" />
    <circle cx="18" cy="12" r="2.4" />
    <path d="M6 8.4v7.2M8.3 6.6l7.4 4" />
  </svg>
);
export const IconDiff = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M7 3v12M4 9h6M16 21V9M13 15h6" />
  </svg>
);
export const IconExternal = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M7 17L17 7" />
    <path d="M9 7h8v8" />
  </svg>
);
export const IconClose = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const IconSun = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
  </svg>
);
export const IconMoon = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M20 14.7A8 8 0 019.3 4 8 8 0 1020 14.7z" />
  </svg>
);
export const IconSpark = (p: P) => (
  <svg {...base} className={p.class} fill="currentColor" stroke="none">
    <path d="M12 3.2c.7 4.3 2.1 5.7 6.4 6.4-4.3.7-5.7 2.1-6.4 6.4-.7-4.3-2.1-5.7-6.4-6.4 4.3-.7 5.7-2.1 6.4-6.4z" />
  </svg>
);
export const IconUser = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="12" cy="8.5" r="3.6" />
    <path d="M5.5 19.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2" />
  </svg>
);
export const IconLock = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
    <path d="M8 10.5V8a4 4 0 018 0v2.5" />
  </svg>
);
export const IconUnlock = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
    <path d="M8 10.5V8a4 4 0 017.6-1.7" />
  </svg>
);
export const IconCopy = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 012-2h9" />
  </svg>
);
export const IconBranch = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="7" cy="6" r="2.4" />
    <circle cx="7" cy="18" r="2.4" />
    <circle cx="17" cy="8" r="2.4" />
    <path d="M7 8.4v7.2M17 10.4c0 3-3 3.6-6 3.8" />
  </svg>
);
export const IconCommit = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M3 12h5.8M15.2 12H21" />
  </svg>
);
export const IconServer = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="4" y="4" width="16" height="6" rx="1.6" />
    <rect x="4" y="14" width="16" height="6" rx="1.6" />
    <path d="M8 7h.01M8 17h.01" />
  </svg>
);
export const IconFolder = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 6h5l1.6 2H20v10H4z" />
  </svg>
);
export const IconPaneLeft = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M9.5 4v16" />
    <path d="M5.5 8h1.5" />
  </svg>
);
export const IconPaneRight = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M14.5 4v16" />
    <path d="M17.5 8h1" />
  </svg>
);
export const IconPaneTop = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 8.5h18" />
    <path d="M6.5 6.2h2" />
  </svg>
);
export const IconPick = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M5 3l6 16 2-6 6-2z" />
  </svg>
);
export const IconShot = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="3" y="6" width="18" height="14" rx="2" />
    <circle cx="12" cy="13" r="3.2" />
    <path d="M8 6l1.4-2h5.2L16 6" />
  </svg>
);

export const IconMenu = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const IconMaximize = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);
export const IconFullscreen = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);

export const IconBraces = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1" />
  </svg>
);
export const IconComment = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M4 5h16v11H9l-5 4z" />
  </svg>
);
export const IconMemoryWrite = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M6 3h10l3 3v15H6z" />
    <path d="M9.5 12h6M9.5 16h4" />
    <path d="M9.5 3v5h5V3" />
  </svg>
);
export const IconNote = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M6 3h10l3 3v15H6z" />
    <path d="M9.5 12h6M9.5 16h4" />
  </svg>
);
export const IconTag = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M3 12V4h8l10 10-8 8z" />
    <circle cx="7.5" cy="7.5" r="1.2" />
  </svg>
);
export const IconMerge = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="6" cy="6" r="2.4" />
    <circle cx="6" cy="18" r="2.4" />
    <circle cx="18" cy="18" r="2.4" />
    <path d="M6 8.4v7.2M8 7c6 0 10 3 10 8.6" />
  </svg>
);
export const IconQuestion = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8h.01" />
  </svg>
);
export const IconSplitPlans = (p: P) => (
  <svg {...base} className={p.class}>
    <path d="M5 5h5v14H5zM14 5h5v5h-5zM14 14h5v5h-5z" />
  </svg>
);
export const IconGlobe = (p: P) => (
  <svg {...base} className={p.class}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.5 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.5-3.6-8.5S9.5 6.1 12 3.5z" />
  </svg>
);
export const IconAgent = (p: P) => (
  <svg {...base} className={p.class}>
    <rect x="5" y="7" width="14" height="11" rx="3" />
    <path d="M12 7V4M9.5 12h.01M14.5 12h.01" />
  </svg>
);

export const TOOL_ICON: Record<string, (p: P) => ReactElement> = {
  read: IconFile,
  glob: IconFile,
  list: IconFile,
  edit: IconEdit,
  write: IconEdit,
  multiedit: IconEdit,
  patch: IconEdit,
  grep: IconSearch,
  bash: IconTerminal,
  terminal: IconTerminal,
  plan: IconPlan,
};
