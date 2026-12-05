import type { JSONContent } from "@tiptap/core";
import { readAlignedMarkdown } from "@/lib/compact-markdown";
import { matchedProjectNarrative } from "@/lib/project-narrative";

const copyClass = "max-w-3xl text-base leading-8 text-muted-foreground";

function renderNode(node: JSONContent, index: number) {
  const children = () => node.content?.map(renderNode);
  switch (node.type) {
    case "paragraph": return <p key={index} className="whitespace-pre-wrap" style={{ textAlign: node.attrs?.textAlign }}>{children()}{!node.content?.length && <br />}</p>;
    case "bulletList": return <ul key={index} className="list-disc space-y-1 pl-5">{children()}</ul>;
    case "orderedList": return <ol key={index} start={node.attrs?.start} className="list-decimal space-y-1 pl-5">{children()}</ol>;
    case "listItem": return <li key={index}>{children()}</li>;
    case "horizontalRule": return <hr key={index} className="border-border" />;
    case "hardBreak": return <br key={index} />;
    case "text": {
      let text: React.ReactNode = node.text;
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") text = <strong className="font-semibold text-foreground">{text}</strong>;
        if (mark.type === "italic") text = <em>{text}</em>;
        if (mark.type === "underline") text = <u>{text}</u>;
        if (mark.type === "link") text = <a href={mark.attrs?.href} className="font-medium text-foreground underline underline-offset-4">{text}</a>;
      }
      return <span key={index}>{text}</span>;
    }
  }
}

export function RichTextCopy({ document, text, className = copyClass }: { document?: string; text: string; className?: string }) {
  const parsed = matchedProjectNarrative(document, text);
  return parsed
    ? <div className={`space-y-3 ${className}`}>{parsed.content?.map(renderNode)}</div>
    : <p className={`whitespace-pre-wrap ${className}`}>{text}</p>;
}

export function AlignedMarkdownCopy({ markdown, fallback }: { markdown: string; fallback: React.ReactNode }) {
  const document = readAlignedMarkdown(markdown);
  return document ? <div>{document.content?.map(renderNode)}</div> : fallback;
}
