import { localRecognitions, type RecognitionEntry } from "@/config/recognition";

export async function getRecognitions(): Promise<RecognitionEntry[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return localRecognitions;
  }

  try {
    const { client } = await import("@/sanity/lib/client");
    const entries = await client.withConfig({ useCdn: false, perspective: "published" }).fetch<RecognitionEntry[]>(
      `*[_type == "recognition"] | order(coalesce(order, 100) asc, _id asc) {
        "id": _id, title, issuer, issued, category, tags, credentialUrl, "logo": logo.asset->url
      }`,
      {},
      { next: { revalidate: 60 } },
    );

    return entries.map((entry) => ({
      ...entry,
      tags: entry.tags ?? [],
      credentialUrl: entry.credentialUrl ?? undefined,
      logo: entry.logo ?? localRecognitions.find(({ issuer }) => issuer === entry.issuer)?.logo,
    }));
  } catch (error) {
    console.error("Could not load published recognition from Sanity", error);
    return localRecognitions;
  }
}
