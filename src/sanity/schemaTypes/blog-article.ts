import { defineArrayMember, defineField, defineType } from "sanity";

function localizedText(name: string, title: string, type: "string" | "text" = "string") {
  return defineField({
    name,
    title,
    type: "object",
    fields: [
      defineField({ name: "en", title: "English", type, validation: (rule) => rule.required() }),
      defineField({ name: "id", title: "Bahasa Indonesia", type, validation: (rule) => rule.required() }),
    ],
    validation: (rule) => rule.required(),
  });
}

const webUrl = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "url",
    validation: (rule) => rule.required().uri({ scheme: ["http", "https"] }),
  });

export const blogArticle = defineType({
  name: "blogArticle",
  title: "Blog Article",
  type: "document",
  fields: [
    localizedText("title", "Title"),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title.en" },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "slugId", title: "Indonesian slug", type: "slug", options: { source: "title.id" } }),
    defineField({ name: "previousSlugs", type: "array", of: [defineArrayMember({ type: "string" })], hidden: true }),
    defineField({ name: "date", title: "Publication date", type: "date", validation: (rule) => rule.required() }),
    localizedText("category", "Category"),
    localizedText("description", "Description", "text"),
    defineField({ name: "cover", type: "image", validation: (rule) => rule.required() }),
    localizedText("coverAlt", "Cover alt text"),
    defineField({
      name: "coverCredit",
      type: "object",
      fields: [
        defineField({ name: "name", title: "Creator", type: "string", validation: (rule) => rule.required() }),
        webUrl("url", "Source URL"),
        webUrl("license", "License URL"),
      ],
    }),
    defineField({
      name: "sections",
      type: "array",
      of: [
        defineArrayMember({
          name: "articleSection",
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "Anchor ID",
              description: "Keep this value stable after publishing so links to this section continue to work.",
              type: "string",
              validation: (rule) => rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
            }),
            localizedText("title", "Title"),
            defineField({
              name: "paragraphs",
              type: "object",
              fields: [
                defineField({ name: "en", title: "English", type: "array", of: [defineArrayMember({ type: "text" })], validation: (rule) => rule.required().min(1) }),
                defineField({ name: "id", title: "Bahasa Indonesia", type: "array", of: [defineArrayMember({ type: "text" })], validation: (rule) => rule.required().min(1) }),
              ],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "richContent",
              type: "object",
              hidden: true,
              fields: [
                defineField({ name: "en", type: "text" }),
                defineField({ name: "id", type: "text" }),
              ],
            }),
          ],
          preview: { select: { title: "title.en", subtitle: "id" } },
        }),
      ],
      validation: (rule) => rule.required().min(1).custom((sections) => {
        const ids = sections?.map((section) => (section as { id?: string }).id).filter(Boolean) ?? [];
        return new Set(ids).size === ids.length || "Anchor IDs must be unique within the article.";
      }),
    }),
    defineField({
      name: "references",
      type: "array",
      of: [
        defineArrayMember({
          name: "articleReference",
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
            webUrl("url", "URL"),
          ],
        }),
      ],
    }),
  ],
  preview: { select: { title: "title.en", subtitle: "date", media: "cover" } },
});
