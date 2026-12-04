"use client";

import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { SimpleDocumentEditor } from "@/components/templates/simple-document-editor";

export function BiographyEditor({ title, language, document, onChange }: {
  title: string;
  language: string;
  document: JSONContent;
  onChange: (document: JSONContent) => void;
}) {
  const [initial] = useState(document);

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
