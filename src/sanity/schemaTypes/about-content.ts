import { defineArrayMember, defineField, defineType } from "sanity";

function localized(name: string, type: "string" | "text" = "string", description?: string) {
  return defineField({
    name,
    type: "object",
    description,
    validation: (rule) => rule.required(),
    fields: ["en", "id"].map((locale) =>
      defineField({
        name: locale,
        title: locale === "en" ? "English" : "Bahasa Indonesia",
        type,
        validation: (rule) => rule.required(),
      }),
    ),
  });
}

export const aboutProfile = defineType({
  name: "aboutProfile",
  title: "About Profile",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "photo", type: "image" }),
    ...["uiux", "frontend", "graphic", "heading", "metadataDescription", "workCta"].map((name) => localized(name)),
    localized("intro", "text"),
    localized("journey", "text", "Use <company>Micholabs</company> to link the company name to its website."),
    localized("personal", "text"),
  ],
  preview: { select: { title: "name", media: "photo" } },
});

export const designApproach = defineType({
  name: "designApproach",
  title: "Design Approach",
  type: "document",
  fields: [
    localized("heading"),
    localized("description", "text"),
    defineField({
      name: "steps",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [defineArrayMember({
        type: "object",
        name: "approachStep",
        fields: [localized("title"), localized("description", "text")],
        preview: { select: { title: "title.en" } },
      })],
    }),
  ],
  preview: { select: { title: "heading.en" } },
});
