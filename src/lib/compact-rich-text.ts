import { StarterKit } from "@tiptap/starter-kit";

import { TextAlign } from "@tiptap/extension-text-align";
import { textAlignments } from "./project-narrative";

export const compactRichTextExtensions = [StarterKit.configure({
  blockquote: false,
  code: false,
  codeBlock: false,
  heading: false,
  strike: false,
  link: { openOnClick: false },
}), TextAlign.configure({ types: ["paragraph"], alignments: [...textAlignments] })];
