import { defineField, defineType } from "sanity";

export const pageSeo = defineType({
  name: "pageSeo",
  title: "Website page SEO",
  type: "document",
  fields: [
    defineField({
      name: "en",
      title: "English",
      type: "object",
      fields: [
        defineField({ name: "title", title: "SEO title", type: "string" }),
        defineField({ name: "description", title: "Meta description", type: "text", rows: 3 }),
        defineField({ name: "image", title: "Open Graph image", type: "image" }),
      ],
    }),
    defineField({
      name: "id",
      title: "Indonesian",
      type: "object",
      fields: [
        defineField({ name: "title", title: "SEO title", type: "string" }),
        defineField({ name: "description", title: "Meta description", type: "text", rows: 3 }),
        defineField({ name: "image", title: "Open Graph image", type: "image" }),
      ],
    }),
  ],
});
