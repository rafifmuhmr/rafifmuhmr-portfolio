import type { StructureResolver } from "sanity/structure";

const singletons = [
  { type: "aboutProfile", id: "about-profile", title: "About Profile" },
  { type: "designApproach", id: "design-approach", title: "Design Approach" },
  { type: "stack", id: "portfolio-stack", title: "Stack" },
];

export const structure: StructureResolver = (S) =>
  S.list().title("Content").items([
    ...S.documentTypeListItems().filter((item) => !singletons.some(({ type }) => type === item.getId())),
    ...singletons.map(({ type, id, title }) =>
      S.listItem().id(id).title(title).child(S.document().schemaType(type).documentId(id)),
    ),
  ]);
