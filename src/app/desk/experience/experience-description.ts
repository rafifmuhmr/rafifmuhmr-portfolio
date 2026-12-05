import { MarkdownManager } from "@tiptap/markdown";
import { compactRichTextExtensions } from "@/lib/compact-rich-text";
import { projectNarrativeFromText, projectNarrativeText, readProjectNarrative } from "@/lib/project-narrative";

const markdown = new MarkdownManager({ extensions: compactRichTextExtensions });

export function parseExperienceDescription(value: string) {
  try {
    const parsed = readProjectNarrative(JSON.stringify(markdown.parse(value)));
    if (parsed && projectNarrativeText(parsed).trim()) return parsed;
  } catch {
    // Keep the original text editable when it contains unsupported markup.
  }
  return projectNarrativeFromText(value);
}

export function serializeExperienceDescription(value: unknown) {
  const parsed = readProjectNarrative(value);
  if (!parsed) return;
  return projectNarrativeText(parsed).trim() ? markdown.serialize(parsed).trim() : "";
}
