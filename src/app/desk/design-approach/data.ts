import "server-only";

import { client } from "@/sanity/lib/client";
import { designApproachId, type DesignApproach } from "@/lib/design-approach";

export const approachClient = client.withConfig({ useCdn: false, perspective: "published" });

export function approachWriteToken() {
  return process.env.SANITY_DESIGN_APPROACH_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function readApproach() {
  return approachClient.fetch<DesignApproach | null>(
    '*[_id == $id && _type == "designApproach"][0]{_rev, heading, description, steps}',
    { id: designApproachId },
    { cache: "no-store" },
  );
}
