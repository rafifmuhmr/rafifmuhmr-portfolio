export const adminGroups: {
  id: "portfolio" | "profile" | "resources";
  title: string;
  items: { type: string; label: string; studioId?: string }[];
}[] = [
  {
    id: "portfolio",
    title: "Portfolio",
    items: [
      { type: "project", label: "Projects" },
      { type: "service", label: "Services" },
      { type: "faq", label: "FAQs" },
    ],
  },
  {
    id: "profile",
    title: "Profile",
    items: [
      { type: "designApproach", label: "Design approach", studioId: "design-approach" },
      { type: "experience", label: "Experience" },
      { type: "education", label: "Education" },
      { type: "recognition", label: "Recognition" },
      { type: "stack", label: "Stack", studioId: "portfolio-stack" },
    ],
  },
  {
    id: "resources",
    title: "Resources",
    items: [
      { type: "blogArticle", label: "Blog articles" },
      { type: "bookmark", label: "Bookmarks" },
      { type: "book", label: "Bookshelf" },
    ],
  },
];
