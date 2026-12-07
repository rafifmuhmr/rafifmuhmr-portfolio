import { defineArrayMember, defineField, defineType } from "sanity";

function localized(name: string, type: "string" | "text" | "array", required = false) {
  return defineField({
    name,
    type: "object",
    fields: ["en", "id"].map((locale) => {
      const title = locale === "en" ? "English" : "Bahasa Indonesia";
      return type === "array"
        ? defineField({ name: locale, title, type, of: [defineArrayMember({ type: "string" })] })
        : defineField({ name: locale, title, type, validation: (rule) => required ? rule.required() : rule });
    }),
    validation: (rule) => required ? rule.required() : rule,
  });
}

const month = /^(0[1-9]|1[0-2])\.[0-9]{4}$/;

export const education = defineType({
  name: "education",
  title: "Education",
  type: "document",
  fields: [
    defineField({ name: "school", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "website", type: "url", validation: (rule) => rule.uri({ scheme: ["https", "http"] }) }),
    defineField({ name: "logo", type: "image" }),
    defineField({ name: "hideDefaultLogo", title: "Hide default logo", type: "boolean" }),
    defineField({ name: "order", type: "number", initialValue: 100, validation: (rule) => rule.required().integer().min(1) }),
    defineField({ name: "start", type: "string", description: "MM.YYYY", validation: (rule) => rule.required().regex(month) }),
    defineField({ name: "end", type: "string", description: "MM.YYYY", validation: (rule) => rule.required().regex(month) }),
    localized("level", "string", true),
    localized("degree", "string"),
    localized("fieldOfStudy", "string"),
    localized("description", "text", true),
    localized("skills", "array"),
  ],
  orderings: [{ title: "Portfolio order", name: "portfolioOrder", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "school", subtitle: "level.en", media: "logo" } },
});
