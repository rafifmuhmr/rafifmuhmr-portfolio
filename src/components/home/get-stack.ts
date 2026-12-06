import { stackGroups } from "@/config/stack";
import { stackCacheTag, stackDocumentId, type StackGroup } from "@/lib/stack";

const fallback = stackGroups.map(({ key, items }) => ({
  key,
  items: items.map((item) => ({ ...item, id: item.icon })),
}));

export async function getStack(): Promise<StackGroup[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) return fallback;

  try {
    const { client } = await import("@/sanity/lib/client");
    const groups = await client.withConfig({ useCdn: false, perspective: "published" }).fetch<StackGroup[] | null>(
      `*[_id == $id && _type == "stack"][0].groups[]{
        key, items[]{"id": _key, name, href, icon}
      }`,
      { id: stackDocumentId },
      { next: { revalidate: 60, tags: [stackCacheTag] } },
    );
    return groups?.length ? groups : fallback;
  } catch (error) {
    console.error("Could not load published Stack from Sanity", error);
    return fallback;
  }
}
