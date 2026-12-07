import { defineField, defineType } from "sanity";
import { bookmarkGroups } from "../../config/bookmarks";

export const bookmark = defineType({
  name: "bookmark",
  title: "Bookmark",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "href",
      title: "Website URL",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["https", "http"] }),
    }),
    defineField({
      name: "description",
      type: "object",
      fields: [
        defineField({ name: "en", title: "English", type: "text", validation: (rule) => rule.required() }),
        defineField({ name: "id", title: "Bahasa Indonesia", type: "text", validation: (rule) => rule.required() }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      options: {
        list: bookmarkGroups.map(({ category }) => ({
          title: category[0].toUpperCase() + category.slice(1),
          value: category,
        })),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      type: "number",
      initialValue: 100,
      description: "Lower numbers appear first within the category.",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "logo",
      type: "image",
      description: "Optional. An uploaded logo overrides the built-in logo for imported bookmarks.",
      options: { accept: "image/png,image/webp,image/jpeg" },
    }),
    defineField({ name: "hideDefaultLogo", title: "Hide default logo", type: "boolean" }),
  ],
  preview: { select: { title: "title", subtitle: "category", media: "logo" } },
});
