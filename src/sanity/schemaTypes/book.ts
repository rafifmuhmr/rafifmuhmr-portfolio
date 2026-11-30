import { defineField, defineType } from "sanity";

export const book = defineType({
  name: "book",
  title: "Book",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "cover",
      type: "image",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "object",
      fields: [
        defineField({
          name: "en",
          title: "English",
          type: "text",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "id",
          title: "Indonesia",
          type: "text",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "category", type: "string" }),
    defineField({
      name: "widthMm",
      title: "Width (mm)",
      type: "number",
      validation: (rule) => rule.positive(),
    }),
    defineField({
      name: "heightMm",
      title: "Height (mm)",
      type: "number",
      validation: (rule) => rule.positive(),
    }),
    defineField({ name: "href", title: "Shop URL", type: "url" }),
    defineField({
      name: "gramediaRating",
      title: "Gramedia rating",
      type: "number",
      validation: (rule) => rule.min(0).max(5),
    }),
    defineField({
      name: "editorialRating",
      title: "Editorial rating",
      type: "number",
      validation: (rule) => rule.min(0).max(5),
    }),
    defineField({
      name: "shelfOrder",
      title: "Shelf order",
      type: "number",
      validation: (rule) => rule.integer().min(1),
    }),
  ],
});
