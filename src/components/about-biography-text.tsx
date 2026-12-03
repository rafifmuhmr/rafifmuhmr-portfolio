import type { JSONContent } from "@tiptap/core";
import { safeBiographyLink } from "@/lib/about-biography";

export function AboutBiographyText({ document }: { document: JSONContent }) {
  return (document.content ?? []).map((paragraph, index) => (
    <p key={index} className="whitespace-pre-wrap">
      {(paragraph.content ?? []).map((node, position) => {
        if (node.type === "hardBreak") return <br key={position} />;
        const marks = node.marks ?? [];
        const href = safeBiographyLink(marks.find((mark) => mark.type === "link")?.attrs?.href);
        let text: React.ReactNode = node.text;
        if (marks.some((mark) => mark.type === "bold")) text = <strong className="font-semibold text-foreground">{text}</strong>;
        if (marks.some((mark) => mark.type === "italic")) text = <em>{text}</em>;
        if (href) text = <a href={href} className="font-medium text-foreground underline underline-offset-4">{text}</a>;
        return <span key={position}>{text}</span>;
      })}
      {!paragraph.content?.length && <br />}
    </p>
  ));
}
