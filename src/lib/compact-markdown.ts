import type { JSONContent } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { compactRichTextExtensions } from "@/lib/compact-rich-text";
import { projectNarrativeFromText, projectNarrativeText, readProjectNarrative } from "@/lib/project-narrative";

const markdown = new MarkdownManager({ extensions: compactRichTextExtensions });

// Keep the readable Markdown and store alignment for each paragraph in a trailing comment.
const alignmentComment = /\n\n<!-- paragraph-align:([lcrj-]+) -->$/;
const alignmentValues = { l: "left", c: "center", r: "right", j: "justify" } as const;

function paragraphs(node: JSONContent): JSONContent[] {
  return node.type === "paragraph" ? [node] : (node.content ?? []).flatMap(paragraphs);
}

export function readAlignedMarkdown(value: string) {
  const match = alignmentComment.exec(value);
  if (!match) return;
  try {
    const document = readProjectNarrative(JSON.stringify(markdown.parse(value.slice(0, match.index))));
    if (!document) return;
    const blocks = paragraphs(document);
    if (blocks.length !== match[1].length) return;
    blocks.forEach((block, index) => {
      const alignment = alignmentValues[match[1][index] as keyof typeof alignmentValues];
      if (alignment) block.attrs = { ...block.attrs, textAlign: alignment };
    });
    return document;
  } catch {
    return;
  }
}

export function parseCompactMarkdown(value: string) {
  const aligned = readAlignedMarkdown(value);
  if (aligned) return aligned;
  try {
    const parsed = readProjectNarrative(JSON.stringify(markdown.parse(value)));
    if (parsed && projectNarrativeText(parsed).trim()) return parsed;
  } catch {
    // Keep the original text editable when it contains unsupported markup.
  }
  return projectNarrativeFromText(value);
}

export function serializeCompactMarkdown(value: unknown) {
  const parsed = readProjectNarrative(value);
  if (!parsed) return;
  if (!projectNarrativeText(parsed).trim()) return "";
  const body = markdown.serialize(parsed).trim();
  const alignment = paragraphs(parsed).map((block) => block.attrs?.textAlign?.[0] ?? "-").join("");
  return /[crj]/.test(alignment) ? `${body}\n\n<!-- paragraph-align:${alignment} -->` : body;
}
