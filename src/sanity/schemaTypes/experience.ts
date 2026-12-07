import { defineArrayMember, defineField, defineType } from "sanity";
import { experienceMonth } from "../../lib/experience-content";
import { experienceIcons } from "../../config/experience-icons";

function localized(name: string, type: "string" | "text" | "array") {
  return defineField({
    name,
    type: "object",
    fields: ["en", "id"].map((locale) => {
      const title = locale === "en" ? "English" : "Bahasa Indonesia";
      return type === "array"
        ? defineField({ name: locale, title, type, of: [defineArrayMember({ type: "string" })] })
        : defineField({ name: locale, title, type, validation: (rule) => rule.required() });
    }),
    validation: (rule) => rule.required(),
  });
}


export const experience = defineType({
  name: "experience",
  title: "Experience",
  type: "document",
  fields: [
    defineField({ name: "companyName", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "companyWebsite", type: "url", validation: (rule) => rule.uri({ scheme: ["http", "https"] }) }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "isCurrentEmployer", type: "boolean", initialValue: false }),
    defineField({ name: "order", type: "number", initialValue: 100, validation: (rule) => rule.required().integer().min(1) }),
    defineField({ name: "logo", type: "image" }),
    defineField({ name: "hideDefaultLogo", title: "Hide default logo", type: "boolean" }),
    defineField({ name: "logoDark", title: "Dark mode logo", type: "image" }),
    defineField({ name: "hideDefaultLogoDark", title: "Hide default dark mode logo", type: "boolean" }),
    defineField({
      name: "positions",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [defineArrayMember({
        name: "experiencePosition",
        type: "object",
        fields: [
          localized("title", "string"),
          localized("employmentType", "string"),
          defineField({ name: "start", type: "string", description: "MM.YYYY", validation: (rule) => rule.required().regex(experienceMonth) }),
          defineField({ name: "end", type: "string", description: "MM.YYYY. Leave empty for ongoing roles.", validation: (rule) => rule.regex(experienceMonth) }),
          localized("description", "text"),
          localized("skills", "array"),
          defineField({ name: "icon", type: "string", options: { list: experienceIcons } }),
        ],
        preview: { select: { title: "title.en", subtitle: "employmentType.en" } },
      })],
    }),
  ],
  orderings: [{ title: "Portfolio order", name: "portfolioOrder", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "companyName", subtitle: "location", media: "logo" } },
});
