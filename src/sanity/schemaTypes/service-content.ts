import { defineArrayMember, defineField, defineType } from "sanity";

function localized(name: string, type: "string" | "text" | "array") {
  return defineField({
    name,
    type: "object",
    validation: (rule) => rule.required(),
    fields: ["en", "id"].map((locale) => {
      const title = locale === "en" ? "English" : "Bahasa Indonesia";
      return type === "array"
        ? defineField({ name: locale, title, type, of: [defineArrayMember({ type: "string" })], validation: (rule) => rule.required().min(1) })
        : defineField({ name: locale, title, type, validation: (rule) => rule.required() });
    }),
  });
}

const order = defineField({
  name: "order",
  type: "number",
  description: "Lower numbers appear first.",
  initialValue: 100,
  validation: (rule) => rule.required().integer().min(1),
});

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  fields: [
    localized("title", "string"),
    localized("description", "text"),
    defineField({
      name: "descriptionRich",
      type: "object",
      hidden: true,
      fields: ["en", "id"].map((name) => defineField({ name, type: "text" })),
    }),
    localized("deliverables", "array"),
    defineField({
      name: "icon",
      type: "string",
      initialValue: "design",
      options: { list: [{ title: "Design", value: "design" }, { title: "Code", value: "code" }] },
    }),
    defineField({ name: "showDesignExamples", type: "boolean", initialValue: false }),
    order,
  ],
  preview: { select: { title: "title.en" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    localized("question", "string"),
    localized("answer", "text"),
    defineField({
      name: "answerRich",
      type: "object",
      hidden: true,
      fields: ["en", "id"].map((name) => defineField({ name, type: "text" })),
    }),
    order,
  ],
  preview: { select: { title: "question.en" } },
});
