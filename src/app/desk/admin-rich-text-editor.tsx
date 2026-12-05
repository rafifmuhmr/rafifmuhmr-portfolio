"use client";

import { Suspense, useState } from "react";
import { useEditor } from "@tiptap/react";
import { compactRichTextExtensions } from "@/lib/compact-rich-text";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { matchedProjectNarrative, projectNarrativeFromText } from "@/lib/project-narrative";
import "@/components/editor/style.css";

export function CompactEditorCanvas({ id, content, disabled, onChange }: {
  id: string;
  content: JSONContent;
  disabled: boolean;
  onChange: (document: JSONContent) => void;
}) {
  return (
    <Suspense fallback={<div className="min-h-24 rounded-lg border" />}>
      <CompactEditor id={id} content={content} disabled={disabled} onChange={onChange} />
    </Suspense>
  );
}

function CompactEditor({ id, content, disabled, onChange }: Parameters<typeof CompactEditorCanvas>[0]) {
  const editor = useEditor({
    extensions: compactRichTextExtensions,
    content,
    editable: !disabled,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-labelledby": `${id}-label`,
        "aria-multiline": "true",
        class: "min-h-24",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  return (
    <RichTextEditor editor={editor} variant="compact" editable={!disabled} className="min-w-0 rounded-xl bg-card p-1">
      <RichTextEditor.Toolbar className="justify-start border-0 bg-transparent px-2 py-2 [@media(max-width:640px)]:flex-wrap [@media(max-width:640px)]:overflow-visible [@media(max-width:640px)]:[mask-image:none]">
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
          <RichTextEditor.Hr />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.AlignLeft />
          <RichTextEditor.AlignCenter />
          <RichTextEditor.AlignRight />
          <RichTextEditor.AlignJustify />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup className="ml-auto">
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content className="rounded-lg border border-(--rte-hairline) bg-background" />
    </RichTextEditor>
  );
}

export function AdminRichTextEditor({ id, label, text, document, initialContent, disabled }: {
  id: string;
  label: string;
  text: string;
  document?: string;
  initialContent?: JSONContent;
  disabled: boolean;
}) {
  const [initial] = useState(() => initialContent ?? matchedProjectNarrative(document, text) ?? projectNarrativeFromText(text));
  const [value, setValue] = useState(() => JSON.stringify(initial));

  return (
    <div className="grid min-w-0 gap-2">
      <p id={`${id}-label`} className="text-sm font-medium">{label}</p>
      <input type="hidden" name={`narrative.${id}`} value={value} />
      <CompactEditorCanvas id={id} content={initial} disabled={disabled}
        onChange={(content) => setValue(JSON.stringify(content))} />
    </div>
  );
}
