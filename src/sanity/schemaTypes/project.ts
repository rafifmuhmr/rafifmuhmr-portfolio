import { projectNarrativeFields } from "../../lib/project-narrative";
import { defineArrayMember, defineField, defineType } from "sanity";

function localizedCopy(name: string, title: string, type: "string" | "text" = "string") {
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

function localizedList(name: string, title: string, required = true) {
  return defineField({
    name,
    title,
    type: "object",
    fields: [
      defineField({ name: "en", title: "English", type: "array", of: [defineArrayMember({ type: "string" })], validation: (rule) => required ? rule.required() : rule }),
      defineField({ name: "id", title: "Bahasa Indonesia", type: "array", of: [defineArrayMember({ type: "string" })], validation: (rule) => required ? rule.required() : rule }),
    ],
    validation: (rule) => required ? rule.required() : rule,
  });
}

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (rule) => rule.required() }),
    defineField({
      name: "category",
      type: "string",
      options: { list: ["UI/UX Design", "Frontend Development", "Graphic Design"] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "platform",
      type: "string",
      options: { list: ["Web", "Mobile"] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "format",
      type: "string",
      options: { list: [{ title: "Social media", value: "socialMedia" }] },
    }),
    defineField({ name: "year", type: "number", validation: (rule) => rule.required().integer().min(1900) }),
    localizedCopy("timeline", "Timeline"),
    localizedCopy("role", "Role"),
    localizedCopy("scope", "Scope"),
    defineField({ name: "tool", type: "string" }),
    defineField({ name: "featured", type: "boolean", initialValue: false }),
    defineField({
      name: "sourceUrl",
      title: "External project URL",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["https", "http"] }),
    }),
    defineField({ name: "cover", type: "image", validation: (rule) => rule.required() }),
    defineField({ name: "gallery", type: "array", of: [defineArrayMember({ type: "image" })] }),
    localizedCopy("subtitle", "Subtitle"),
    localizedCopy("description", "Description", "text"),
    localizedList("tags", "Tags", false),
    localizedCopy("overview", "Overview", "text"),
    localizedCopy("challenge", "Challenge", "text"),
    defineField({
      name: "process",
      type: "array",
      of: [
        defineArrayMember({
          name: "processStep",
          title: "Process step",
          type: "object",
          fields: [
            localizedCopy("title", "Title"),
            localizedCopy("description", "Description", "text"),
          ],
          preview: { select: { title: "title.en" } },
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    localizedCopy("solution", "Solution", "text"),
    localizedList("deliverables", "Deliverables"),
    localizedCopy("reflection", "Reflection", "text"),
    defineField({
      name: "narrative",
      type: "object",
      hidden: true,
      fields: projectNarrativeFields.map((name) => defineField({
        name,
        type: "object",
        fields: [
          defineField({ name: "en", type: "text" }),
          defineField({ name: "id", type: "text" }),
        ],
      })),
    }),
  ],
  preview: { select: { title: "title", subtitle: "category", media: "cover" } },
});
