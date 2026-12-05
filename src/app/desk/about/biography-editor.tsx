"use client";

import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import dynamic from "next/dynamic";
import { readProjectNarrative } from "@/lib/project-narrative";
import { CompactEditorCanvas } from "../admin-rich-text-editor";

const SimpleDocumentEditor = dynamic(() =>
  import("@/components/templates/simple-document-editor").then((module) => module.SimpleDocumentEditor),
);

export function BiographyEditor({ title, language, document, onChange }: {
  title: string;
  language: string;
  document: JSONContent;
  onChange: (document: JSONContent) => void;
}) {
  const [initial] = useState(document);
  const [useCompact] = useState(() =>
    Boolean(readProjectNarrative(JSON.stringify(initial))),
  );

  if (useCompact) {
    return (
      <div className="grid min-w-0 gap-2">
        <p id="profile-biography-label" className="sr-only">{title}</p>
        <CompactEditorCanvas id="profile-biography" content={initial} disabled={false} onChange={onChange} />
      </div>
    );
  }

  return (
    <SimpleDocumentEditor
      initialContent={initial}
      initialTitle={title}
      fixedTitle
      onChange={onChange}
      collaborators={[]}
      path={["About profile", language]}
    />
  );
}
