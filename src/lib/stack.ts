import { stackGroups } from "@/config/stack";

export const stackDocumentId = "portfolio-stack";
export const stackCacheTag = "portfolio-stack";

export type StackCategory = (typeof stackGroups)[number]["key"];
export type StackGroup = {
  key: StackCategory;
  items: { id: string; name: string; href: string; icon?: string }[];
};

export function stackWebsite(value: string) {
  const url = URL.parse(value);
  return url && (url.protocol === "https:" || url.protocol === "http:") ? value : undefined;
}
