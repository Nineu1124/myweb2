import { noteSlugs } from "./note-routes";

// Keep the public section ids independent of the menu order.
export const SECTION_IDS = ["about", "projects", "notes", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const MENU_ORDER = [
  "projects",
  "about",
  "notes",
  "contact",
] as const satisfies readonly SectionId[];
export const SECTIONS = {
  about: { index: "N-02", label: "关于我", title: "ABOUT", href: "/about/" },
  projects: { index: "N-01", label: "作品集", title: "PROJECTS", href: "/projects/" },
  notes: { index: "N-03", label: "笔记", title: "NOTES", href: "/notes/" },
  contact: { index: "N-04", label: "联系我", title: "CONTACT", href: "/contact/" },
} as const satisfies {
  [K in SectionId]: { index: string; label: string; title: Uppercase<K>; href: `/${K}/` };
};

export const PROOF_ROUTES = new Set<string>([
  "/projects/tsukiori/",
  "/projects/white-sail-bay/",
  "/projects/lodestar/",
  "/projects/abyss/",
  "/projects/ninth-pixel/",
  "/projects/echoes/",
  "/projects/talking-bot/",
  "/",
  "/archive/",
  ...Object.values(noteSlugs).map((slug) => `/notes/${slug}/`),
  ...MENU_ORDER.map((key) => SECTIONS[key].href),
]);
