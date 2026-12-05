import { defineArrayMember, defineField, defineType } from "sanity";
import { isRoleOrder, roleIds, roleLabelMaxLength } from "@/lib/about-roles";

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
    defineField({
      name: "roles",
      type: "array",
      validation: (rule) => rule.min(1),
      of: [defineArrayMember({
        name: "aboutRole",
        type: "object",
        fields: [
          defineField({ name: "en", title: "English", type: "string", validation: (rule) => rule.required().max(roleLabelMaxLength) }),
          defineField({ name: "id", title: "Indonesian", type: "string", validation: (rule) => rule.required().max(roleLabelMaxLength) }),
        ],
        preview: { select: { title: "en", subtitle: "id" } },
      })],
    }),
    defineField({
      name: "roleOrder",
      title: "Role order",
      type: "array",
      initialValue: [...roleIds],
      of: [defineArrayMember({
        type: "string",
        options: { list: [
          { title: "UI/UX role", value: "uiux" },
          { title: "Frontend role", value: "frontend" },
          { title: "Graphic design role", value: "graphic" },
        ] },
      })],
      validation: (rule) => rule.custom((value) =>
        value === undefined || isRoleOrder(value) || "Include each of the three roles exactly once.",
      ),
    }),
    ...["uiux", "frontend", "graphic", "heading", "metadataDescription", "workCta"].map((name) => localized(name)),
    defineField({
      name: "biography",
      type: "object",
      fields: [
        { name: "intro", title: "Introduction" },
        { name: "journey", title: "Career journey" },
        { name: "personal", title: "Outside work" },
      ].map(({ name, title }) => defineField({
        name,
        title,
        type: "object",
        fields: ["en", "id"].map((locale) => defineField({
          name: locale,
          title: locale === "en" ? "English" : "Bahasa Indonesia",
          type: "array",
          of: [defineArrayMember({
            type: "block",
            styles: [{ title: "Normal", value: "normal" }],
            lists: [],
            marks: {
              decorators: [{ title: "Bold", value: "strong" }, { title: "Italic", value: "em" }],
              annotations: [{
                name: "link",
                type: "object",
                fields: [{ name: "href", type: "url", validation: (rule) => rule.required().uri({ scheme: ["http", "https", "mailto"] }) }],
              }],
            },
          })],
        })),
      })),
    }),
    defineField({
      name: "fullBiography",
      title: "Full editor biography",
      type: "object",
      hidden: true,
      fields: ["intro", "journey", "personal"].map((name) => defineField({
        name,
        type: "object",
        fields: ["en", "id"].map((locale) => defineField({ name: locale, type: "text" })),
      })),
    }),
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
        fields: [
          localized("title"),
          localized("description", "text"),
          defineField({
            name: "descriptionRich",
            type: "object",
            hidden: true,
            fields: ["en", "id"].map((name) => defineField({ name, type: "text" })),
          }),
        ],
        preview: { select: { title: "title.en" } },
      })],
    }),
  ],
  preview: { select: { title: "heading.en" } },
});
