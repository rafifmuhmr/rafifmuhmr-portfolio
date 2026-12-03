export const websitePages = {
  home: { label: "Home", en: "/en", id: "/id" },
  work: { label: "Work", en: "/en/work", id: "/id/karya" },
  about: { label: "About", en: "/en/about", id: "/id/about" },
  services: { label: "Services", en: "/en/services", id: "/id/services" },
  blog: { label: "Blog", en: "/en/blog", id: "/id/blog" },
  bookmarks: { label: "Bookmarks", en: "/en/bookmarks", id: "/id/bookmarks" },
  bookshelf: { label: "Bookshelf", en: "/en/bookshelf", id: "/id/bookshelf" },
} as const;

export type WebsitePage = keyof typeof websitePages;

export const websitePageEntries = Object.entries(websitePages);
