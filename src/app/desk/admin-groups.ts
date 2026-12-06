export type AdminGroup = {
  id: "portfolio" | "profile" | "resources";
  title: string;
  description: string;
  editor?: { href: string; label: string };
  items: { type: string; label: string; studioId?: string; href?: string }[];
};

export const adminGroups: AdminGroup[] = [
  {
    id: "portfolio",
    title: "Work & services",
    description: "Project case studies, services, and frequently asked questions.",
    items: [
      { type: "project", label: "Project case studies", href: "/desk/projects" },
      { type: "service", label: "Services", href: "/desk/services" },
      { type: "faq", label: "FAQs", href: "/desk/faqs" },
    ],
  },
  {
    id: "profile",
    title: "About & career",
    description: "Profile details, design approach, and career history.",
    editor: { href: "/desk/about", label: "Profile & biography" },
    items: [
      { type: "designApproach", label: "Design approach", href: "/desk/design-approach" },
      { type: "experience", label: "Work experience", href: "/desk/experience" },
      { type: "education", label: "Education", href: "/desk/education" },
      { type: "recognition", label: "Recognition", href: "/desk/recognition" },
    ],
  },
  {
    id: "resources",
    title: "Writing & resources",
    description: "Blog articles, saved links, reading list, and tools.",
    items: [
      { type: "blogArticle", label: "Blog articles", href: "/desk/blog" },
      { type: "bookmark", label: "Bookmarks", href: "/desk/bookmarks" },
      { type: "book", label: "Bookshelf", href: "/desk/bookshelf" },
      { type: "stack", label: "Tech stack", studioId: "portfolio-stack" },
    ],
  },
];
