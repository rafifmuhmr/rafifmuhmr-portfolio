import type { JSONContent } from "@tiptap/core";
import { contact } from "@/config/contact";

type LinkDefinition = { _key: string; _type: "link"; href: string };
export type BiographyBlock = {
  _key: string;
  _type: "block";
  style: "normal";
  markDefs: LinkDefinition[];
  children: { _key: string; _type: "span"; text: string; marks: string[] }[];
};
export type BiographyField = "intro" | "journey" | "personal";
export type Biography = Partial<Record<BiographyField, Partial<Record<"en" | "id", BiographyBlock[]>>>>;

export function safeBiographyLink(value: unknown) {
  if (typeof value !== "string" || value.length > 2048) return undefined;
  try {
    const url = new URL(value);
    if (["https:", "http:", "mailto:"].includes(url.protocol)) return value;
  } catch {
    return undefined;
  }
}

export function biographyToEditor(blocks: BiographyBlock[] | undefined, legacy: string): JSONContent {
  if (!blocks?.length) {
    const parts = legacy.split(/<company>([^<]+)<\/company>/g);
    return {
      type: "doc",
      content: [{
        type: "paragraph",
        content: parts.flatMap((text, index) => text ? [{
          type: "text",
          text,
          marks: index % 2 ? [{ type: "link", attrs: { href: contact.companyUrl } }] : [],
        }] : []),
      }],
    };
  }

  return {
    type: "doc",
    content: blocks.map((block) => ({
      type: "paragraph",
      content: block.children.flatMap((span) => span.text ? [{
        type: "text",
        text: span.text,
        marks: (span.marks ?? []).flatMap((mark): NonNullable<JSONContent["marks"]> => {
          if (mark === "strong") return [{ type: "bold" }];
          if (mark === "em") return [{ type: "italic" }];
          const href = safeBiographyLink(block.markDefs?.find((definition) => definition._key === mark)?.href);
          return href ? [{ type: "link", attrs: { href } }] : [];
        }),
      }] : []),
    })),
  };
}

export type FullBiography = Partial<Record<BiographyField, Partial<Record<"en" | "id", string>>>>;

export function readBiographyDocument(value: string | undefined): JSONContent | undefined {
  if (!value) return;
  try {
    const document: JSONContent = JSON.parse(value);
    if (document?.type === "doc" && Array.isArray(document.content)) return document;
  } catch {
    return undefined;
  }
}

export const biographyDocumentLimit = 750_000;

export function validateFullBiography(value: unknown, maxCharacters: number): string {
  if (typeof value !== "string" || value.length > biographyDocumentLimit) throw new Error("Biography is too large.");
  const document = readBiographyDocument(value);
  if (!document) throw new Error("Invalid biography document.");
  let characters = 0;
  let hasContent = false;
  let nodes = 0;

  function inspect(node: JSONContent, depth: number) {
    if (!node || typeof node.type !== "string" || depth > 24 || ++nodes > 3000) {
      throw new Error("Invalid biography structure.");
    }
    if (node.type === "imagePlaceholder") throw new Error("Finish inserting the image or remove its placeholder.");
    if (node.text !== undefined) {
      if (typeof node.text !== "string") throw new Error("Invalid biography text.");
      characters += node.text.length;
      hasContent ||= Boolean(node.text.trim());
    }
    if (typeof node.attrs?.src === "string") {
      const src = node.attrs.src;
      const raster = /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(src);
      const web = /^https?:\/\//i.test(safeBiographyLink(src) ?? "");
      if (!raster && !web) throw new Error("Invalid media URL.");
      hasContent = true;
    }
    hasContent ||= node.type === "twitter" || node.type === "mermaid";
    for (const mark of node.marks ?? []) {
      if (mark.type === "link" && !safeBiographyLink(mark.attrs?.href)) throw new Error("Invalid biography link.");
    }
    for (const child of node.content ?? []) inspect(child, depth + 1);
  }

  inspect(document, 0);
  if (!hasContent || characters > maxCharacters) throw new Error("Invalid biography length.");
  return value;
}
