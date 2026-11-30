import { defineArrayMember, defineField, defineType } from "sanity";

import { stackGroups } from "@/config/stack";

export const stack = defineType({
  name: "stack",
  title: "Stack",
  type: "document",
  fields: [
    defineField({
      name: "groups",
      type: "array",
      validation: (rule) => rule.required().min(1).custom((groups) => {
        const keys = groups?.map((group) => (group as { key?: string }).key) ?? [];
        return new Set(keys).size === keys.length || "Use each category only once.";
      }),
      of: [defineArrayMember({
        type: "object",
        fields: [
          defineField({
            name: "key",
            title: "Category",
            type: "string",
            options: { list: stackGroups.map(({ key }) => ({ title: key, value: key })) },
            validation: (rule) => rule.required(),
          }),
          defineField({
            name: "items",
            title: "Tools",
            type: "array",
            validation: (rule) => rule.required().min(1),
            of: [defineArrayMember({
              type: "object",
              fields: [
                defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
                defineField({
                  name: "href",
                  title: "Website",
                  type: "url",
                  validation: (rule) => rule.required().uri({ scheme: ["https", "http"] }),
                }),
                defineField({
                  name: "icon",
                  type: "string",
                  options: { list: stackGroups.flatMap(({ items }) =>
                    items.map(({ name, icon }) => ({ title: name, value: icon }))) },
                }),
              ],
              preview: { select: { title: "name" } },
            })],
          }),
        ],
        preview: { select: { title: "key" } },
      })],
    }),
  ],
  preview: { prepare: () => ({ title: "Stack" }) },
});
