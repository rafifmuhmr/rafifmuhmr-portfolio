import { defineArrayMember, defineField, defineType } from "sanity";

export const recognition = defineType({
  name: "recognition",
  title: "Recognition",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "issuer", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "category",
      type: "string",
      initialValue: "certificate",
      options: {
        list: [
          { title: "Certificate", value: "certificate" },
          { title: "Award", value: "award" },
          { title: "Trademark", value: "trademark" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "issued",
      title: "Issue month",
      description: "Use MM.YYYY, for example 12.2025.",
      type: "string",
      validation: (rule) => rule.regex(/^(0[1-9]|1[0-2])\.[0-9]{4}$/),
    }),
    defineField({ name: "credentialUrl", type: "url", validation: (rule) => rule.uri({ scheme: ["https", "http"] }) }),
    defineField({ name: "logo", title: "Issuer logo", type: "image" }),
    defineField({ name: "tags", type: "array", of: [defineArrayMember({ type: "string" })], validation: (rule) => rule.unique() }),
    defineField({ name: "order", type: "number", initialValue: 100, validation: (rule) => rule.required().integer().min(1) }),
  ],
  orderings: [{ title: "Portfolio order", name: "portfolioOrder", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "issuer", media: "logo" } },
});
