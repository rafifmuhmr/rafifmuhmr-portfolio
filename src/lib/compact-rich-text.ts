import { StarterKit } from "@tiptap/starter-kit";

export const compactRichTextExtensions = [StarterKit.configure({
  blockquote: false,
  code: false,
  codeBlock: false,
  heading: false,
  horizontalRule: false,
  strike: false,
  underline: false,
  link: { openOnClick: false },
})];
