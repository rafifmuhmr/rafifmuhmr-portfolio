"use client";

import {
  Link,
  RichTextEditor,
  TwitterEmbed,
  YouTubeEmbed,
} from "@/components/editor";
import type { RichTextEditorVariant } from "@/components/editor";
import { Callout } from "@/components/extensions/callout";
import { CodeBlock } from "@/components/extensions/code-block";
import {
  ImagePlaceholder,
  ResizableImage,
} from "@/components/extensions/image-placeholder";
import { Markdown } from "@/components/extensions/markdown";
import { Mention } from "@/components/extensions/mention";
import type { MentionItem } from "@/components/extensions/mention";
import { Mermaid } from "@/components/extensions/mermaid";
import { PasteCleanup } from "@/components/extensions/paste-cleanup";
import { Table } from "@/components/extensions/table";
import { TableHoverOverlay } from "@/components/extensions/table/table-hover-overlay";
import { CharacterCount } from "@tiptap/extension-character-count";
import { Color } from "@tiptap/extension-color";
import { FontFamily } from "@tiptap/extension-font-family";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { Highlight } from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { useEditor } from "@tiptap/react";
import type { Content, JSONContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Suspense, useEffect } from "react";

import { cn } from "@/lib/utils";

import { FullEditorToolbar } from "./toolbar";

import "@/components/editor/style.css";
import "@/components/extensions/callout/style.css";
import "@/components/extensions/code-block/style.css";
import "@/components/extensions/image-placeholder/style.css";
import "@/components/extensions/mention/style.css";
import "@/components/extensions/table/style.css";

export interface FullEditorProps {
  className?: string;
  content?: Content;
  markdownFilename?: string;
  onChange?: (content: JSONContent) => void;
  placeholder?: string;
  searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
  variant?: RichTextEditorVariant;
  readOnly?: boolean;
  labelledBy?: string;
}

const FullEditorInner = ({
  className,
  content,
  markdownFilename = "document.md",
  onChange,
  placeholder = "Start typing...",
  searchUsers = () => [],
  variant = "default",
  readOnly = false,
  labelledBy,
}: FullEditorProps) => {
  const editor = useEditor({
    content,
    editable: !readOnly,
    editorProps: labelledBy ? {
      attributes: { "aria-labelledby": labelledBy, role: "textbox", "aria-multiline": "true" },
    } : {},
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: false,
        underline: false,
      }),
      Link,
      Underline,
      TextStyle,
      FontFamily,
      TaskList.configure({ HTMLAttributes: { class: "rte-task-list" } }),
      TaskItem.configure({ nested: true }),
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TwitterEmbed,
      YouTubeEmbed,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      CodeBlock,
      Callout,
      Mermaid,
      Table.configure({ resizable: true }),
      ResizableImage,
      ImagePlaceholder,
      Markdown.configure({ pasteMarkdown: true }),
      PasteCleanup,
      Mention.configure({
        debounce: 0,
        heading: "People",
        items: searchUsers,
      }),
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
    shouldRerenderOnTransaction: false,
  });

  useEffect(() => {
    if (readOnly && editor && content) editor.commands.setContent(content, { emitUpdate: false });
  }, [content, editor, readOnly]);

  if (readOnly) {
    return (
      <RichTextEditor editor={editor} variant="compact" editable={false}
        className={cn("border-0 bg-transparent", className)}>
        <RichTextEditor.Content className="[&_.tiptap]:min-h-0! [&_.tiptap]:p-0! [&_.tiptap]:text-inherit" />
      </RichTextEditor>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <RichTextEditor editor={editor} variant={variant}>
        <FullEditorToolbar
          editor={editor}
          markdownFilename={markdownFilename}
        />
        <RichTextEditor.BubbleMenu editor={editor} />
        <RichTextEditor.Content className="px-2" />
        <RichTextEditor.Footer showWordCount />
      </RichTextEditor>
      <TableHoverOverlay editor={editor} />
    </div>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const FullEditor = (props: FullEditorProps) => (
  <Suspense fallback={null}>
    <FullEditorInner {...props} />
  </Suspense>
);
