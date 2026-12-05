import type { JSONContent } from "@tiptap/core";
import { readBiographyDocument } from "./about-biography";

export function blogParagraphs(document: JSONContent): string[] {
  function text(node: JSONContent): string {
    if (node.type === "hardBreak") return "\n";
    if (node.type === "image") return node.attrs?.alt ?? "";
    return node.text ?? (node.content ?? []).map(text).join(
      node.type === "paragraph" || node.type === "heading" ? "" : "\n",
    );
  }

  return (document.content ?? []).map(text).map((line) => line.trim()).filter(Boolean);
}

export function readBlogRichContent(value: string | undefined, paragraphs: string[]) {
  const document = readBiographyDocument(value);
  if (document && JSON.stringify(blogParagraphs(document)) === JSON.stringify(paragraphs)) return document;
}

export function blogEditorContent(value: string | undefined, paragraphs: string[]): JSONContent {
  return readBlogRichContent(value, paragraphs) ?? {
    type: "doc",
    content: paragraphs.map((text) => ({ type: "paragraph", content: text ? [{ type: "text", text }] : [] })),
  };
}
