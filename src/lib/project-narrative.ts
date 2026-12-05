import type { JSONContent } from "@tiptap/core";
import { safeBiographyLink } from "./about-biography";

export const projectNarrativeFields = ["overview", "challenge", "solution", "reflection"] as const;
export type ProjectNarrativeField = (typeof projectNarrativeFields)[number];
export type ProjectNarrative = Partial<Record<ProjectNarrativeField, Partial<Record<"en" | "id", string>>>>;

export const textAlignments = ["left", "center", "right", "justify"] as const;

const allowedChildren: Record<string, readonly string[]> = {
  doc: ["paragraph", "bulletList", "orderedList", "horizontalRule"],
  paragraph: ["text", "hardBreak"],
  bulletList: ["listItem"],
  orderedList: ["listItem"],
  listItem: ["paragraph", "bulletList", "orderedList", "horizontalRule"],
};

export function readProjectNarrative(value: unknown): JSONContent | undefined {
  if (typeof value !== "string" || value.length > 65_536) return;
  let nodes = 0;

  function read(node: JSONContent, depth: number): JSONContent {
    if (!node || typeof node.type !== "string" || depth > 12 || ++nodes > 1500) throw new Error();
    const type = node.type;
    if (type === "text") {
      if (typeof node.text !== "string" || !node.text.length) throw new Error();
      const marks = (node.marks ?? []).map((mark) => {
        if (mark.type === "bold" || mark.type === "italic" || mark.type === "underline") return { type: mark.type };
        const href = mark.type === "link" && safeBiographyLink(mark.attrs?.href);
        if (!href) throw new Error();
        return { type: "link", attrs: { href } };
      });
      return { type, text: node.text, ...(marks.length ? { marks } : {}) };
    }
    if (type === "hardBreak" || type === "horizontalRule") return { type };
    const allowed = allowedChildren[type];
    if (!Array.isArray(allowed)) throw new Error();
    const content = (node.content ?? []).map((child) => {
      if (!allowed.includes(child?.type ?? "")) throw new Error();
      return read(child, depth + 1);
    });
    if ((type !== "paragraph" && !content.length) ||
        (type === "listItem" && content[0]?.type !== "paragraph")) throw new Error();
    const start = node.attrs?.start;
    const textAlign = textAlignments.find((alignment) => alignment === node.attrs?.textAlign);
    return {
      type,
      ...(type === "orderedList" && Number.isInteger(start) && start >= 1 && start <= 9999 ? { attrs: { start } } : {}),
      ...(type === "paragraph" && textAlign ? { attrs: { textAlign } } : {}),
      content,
    };
  }

  try {
    const document: JSONContent = JSON.parse(value);
    if (document?.type === "doc") return read(document, 0);
  } catch {
    return;
  }
}

export function projectNarrativeText(node: JSONContent): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(projectNarrativeText).join(node.type === "paragraph" ? "" : "\n");
}

export function matchedProjectNarrative(value: unknown, plainText: string) {
  const document = readProjectNarrative(value);
  if (document && projectNarrativeText(document).trim() === plainText.trim()) return document;
}

export function projectNarrativeFromText(value: string): JSONContent {
  return {
    type: "doc",
    content: value.split(/\r?\n/).map((line) => ({
      type: "paragraph",
      content: line ? [{ type: "text", text: line }] : [],
    })),
  };
}
