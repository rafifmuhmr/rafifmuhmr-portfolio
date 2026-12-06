import "server-only";

import { stackDocumentId, type StackCategory } from "@/lib/stack";
import { client } from "@/sanity/lib/client";

export type StackDocument = {
  _rev: string;
  groups: {
    _key: string;

    key: StackCategory;
    items: { _key: string; name: string; href: string; icon?: string }[];
  }[];
};

export const stackClient = client.withConfig({ useCdn: false, perspective: "published" });

export function stackWriteToken() {
  return process.env.SANITY_STACK_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function readStack() {
  return stackClient.fetch<StackDocument | null>(
    '*[_id == $id && _type == "stack"][0]{_rev, groups}',
    { id: stackDocumentId },
    { cache: "no-store" },
  );
}
