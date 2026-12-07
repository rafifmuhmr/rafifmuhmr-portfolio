import { localRecognitions, recognitionLogo, type RecognitionEntry } from "@/config/recognition";

import { recognitionTag } from "@/lib/recognition-content";

export async function getRecognitions(): Promise<RecognitionEntry[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return localRecognitions;
  }

  try {
    const { client } = await import("@/sanity/lib/client");
    const entries = await client.withConfig({ useCdn: false, perspective: "published" }).fetch<RecognitionEntry[]>(
      `*[_type == "recognition"] | order(coalesce(order, 100) asc, _id asc) {
        "id": _id, title, issuer, issued, category, tags, credentialUrl, "logo": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))
      }`,
      {},
      { next: { revalidate: 60, tags: [recognitionTag] } },
    );

    return entries.map((entry) => ({
      ...entry,
      tags: entry.tags ?? [],
      credentialUrl: entry.credentialUrl ?? undefined,
      logo: entry.logo ?? recognitionLogo(entry.issuer),
    }));
  } catch (error) {
    console.error("Could not load published recognition from Sanity", error);
    return localRecognitions;
  }
}
