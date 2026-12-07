import { recognitionCategories, recognitionIssueDate } from "../../lib/recognition-content";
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
        list: recognitionCategories.map(({ label, value }) => ({ title: label, value })),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "issued",
      title: "Issue month",
      description: "Use MM.YYYY, for example 12.2025.",
      type: "string",
      validation: (rule) => rule.regex(recognitionIssueDate),
    }),
    defineField({ name: "credentialUrl", type: "url", validation: (rule) => rule.uri({ scheme: ["https", "http"] }) }),
    defineField({ name: "logo", title: "Issuer logo", type: "image" }),
    defineField({ name: "hideDefaultLogo", title: "Hide default logo", type: "boolean" }),
    defineField({ name: "tags", type: "array", of: [defineArrayMember({ type: "string" })], validation: (rule) => rule.unique() }),
    defineField({ name: "order", type: "number", initialValue: 100, validation: (rule) => rule.required().integer().min(1) }),
  ],
  orderings: [{ title: "Portfolio order", name: "portfolioOrder", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "issuer", media: "logo" } },
});
