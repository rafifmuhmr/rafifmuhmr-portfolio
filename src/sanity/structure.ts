import { websitePageEntries } from "@/config/website-pages";
import type { StructureResolver } from "sanity/structure";

const singletons = [
  { type: "aboutProfile", id: "about-profile", title: "About Profile" },
  { type: "designApproach", id: "design-approach", title: "Design Approach" },
  { type: "stack", id: "portfolio-stack", title: "Stack" },
];

export const structure: StructureResolver = (S) =>
  S.list().title("Content").items([
    ...S.documentTypeListItems().filter((item) => item.getId() !== "pageSeo" && !singletons.some(({ type }) => type === item.getId())),
    S.listItem().id("website-pages").title("Website pages").child(
      S.list().title("Website pages").items(
        websitePageEntries.map(([key, { label }]) =>
          S.listItem().id(key).title(label).child(
            S.document().schemaType("pageSeo").documentId(`page-seo-${key}`).title(label),
          ),
        ),
      ),
    ),
    ...singletons.map(({ type, id, title }) =>
      S.listItem().id(id).title(title).child(S.document().schemaType(type).documentId(id)),
    ),
  ]);
