import "server-only";

export const profilePhotoTag = "profile-photo";

export async function getProfilePhoto(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) return null;

  try {
    const { client } = await import("@/sanity/lib/client");
    return await client.withConfig({ useCdn: false, perspective: "published" }).fetch<string | null>(
      '*[_id == "about-profile" && _type == "aboutProfile"][0].photo.asset->url',
      {},
      { next: { revalidate: 60, tags: [profilePhotoTag] } },
    );
  } catch {
    console.error("Could not load the published profile photo from Sanity");
    return null;
  }
}
