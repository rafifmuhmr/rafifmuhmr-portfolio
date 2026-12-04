"use client";

import { Suspense, useState } from "react";
import { useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { matchedProjectNarrative, projectNarrativeFromText } from "@/lib/project-narrative";
import "@/components/editor/style.css";

const extensions = [StarterKit.configure({
  blockquote: false,
  code: false,
  codeBlock: false,
  heading: false,
  horizontalRule: false,
  strike: false,
  underline: false,
  link: { openOnClick: false },
})];

function NarrativeCanvas({ id, content, disabled, onChange }: {
  id: string;
  content: JSONContent;
  disabled: boolean;
  onChange: (document: JSONContent) => void;
}) {
  const editor = useEditor({
    extensions,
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
    <RichTextEditor editor={editor} variant="compact" editable={!disabled} className="min-w-0">
      <RichTextEditor.Toolbar className="justify-start">
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Link />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}

export function ProjectNarrativeEditor({ id, label, text, document, disabled }: {
  id: string;
  label: string;
  text: string;
  document?: string;
  disabled: boolean;
}) {
  const [initial] = useState(() => matchedProjectNarrative(document, text) ?? projectNarrativeFromText(text));
  const [value, setValue] = useState(() => JSON.stringify(initial));

  return (
    <div className="grid min-w-0 gap-2">
      <p id={`${id}-label`} className="text-sm font-medium">{label}</p>
      <input type="hidden" name={`narrative.${id}`} value={value} />
      <Suspense fallback={<div className="min-h-24 rounded-lg border" />}>
        <NarrativeCanvas id={id} content={initial} disabled={disabled}
          onChange={(content) => setValue(JSON.stringify(content))} />
      </Suspense>
    </div>
  );
}
