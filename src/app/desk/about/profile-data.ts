import "server-only";

import { client } from "@/sanity/lib/client";
import type { Profile } from "./profile-fields";

export const profileId = "about-profile";
export const profileClient = client.withConfig({ useCdn: false, perspective: "published" });

export function readProfile() {
  return profileClient.fetch<Profile | null>(
    `*[_id == $id && _type == "aboutProfile"][0]{
      _rev, name, "photoUrl": photo.asset->url, roles, roleOrder, uiux, frontend, graphic, fullBiography, biography, intro, journey, personal
    }`,
    { id: profileId },
    { cache: "no-store" },
  );
}

export function profileWriteToken() {
  return process.env.SANITY_PROFILE_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}
