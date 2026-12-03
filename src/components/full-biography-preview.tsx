"use client";

import type { JSONContent } from "@tiptap/core";
import dynamic from "next/dynamic";

const FullEditor = dynamic(() => import("@/components/templates/full-editor").then((module) => module.FullEditor));

function readableText(node: JSONContent): string {
  if (node.type === "hardBreak") return "\n";
  return node.text ?? node.content?.map(readableText).join(
    node.type === "paragraph" || node.type === "heading" ? "" : "\n",
  ) ?? "";
}

export function FullBiographyPreview({ document }: { document: JSONContent }) {
  return (
    <div className="group/biography">
      <div className="whitespace-pre-wrap group-has-[.tiptap]/biography:hidden">
        {readableText(document)}
      </div>
      <FullEditor content={document} readOnly />
    </div>
  );
}
