"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { stackGroups } from "@/config/stack";
import { stackCacheTag, stackDocumentId, stackWebsite } from "@/lib/stack";
import { requireAdmin } from "../auth";
import { stackClient, stackWriteToken, type StackDocument } from "./data";

type SaveResult = { error: string };
const categoryKeys = new Set<string>(stackGroups.map(({ key }) => key));
const icons = new Set<string>(stackGroups.flatMap(({ items }) => items.map(({ icon }) => icon)));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validKey(value: unknown): value is string {
  return typeof value === "string" && /^[\w-]{1,128}$/.test(value);
}

export async function saveStack(revision: string, _previous: SaveResult | null, form: FormData): Promise<SaveResult> {
  await requireAdmin();
  const token = stackWriteToken();
  if (!token) return { error: "Configure a Sanity write token to enable saving." };

  let submitted: unknown;
  try {
    const value = form.get("groups");
    submitted = typeof value === "string" ? JSON.parse(value) : null;
  } catch {
    return { error: "Reload and try submitting the stack again." };
  }

  if (!Array.isArray(submitted) || !submitted.length || submitted.length > categoryKeys.size) {
    return { error: "Add at least one category. Each category can only be used once." };
  }

  const groups: StackDocument["groups"] = [];
  const usedCategories = new Set<string>();
  const usedGroupKeys = new Set<string>();
  for (const group of submitted) {
    if (!isRecord(group) || !validKey(group._key) || usedGroupKeys.has(group._key)
      || typeof group.key !== "string" || !categoryKeys.has(group.key) || usedCategories.has(group.key)) {
      return { error: "Choose a different category for each group." };
    }
    if (!Array.isArray(group.items) || !group.items.length) {
      return { error: `Add at least one tool to ${group.key}.` };
    }
    usedCategories.add(group.key);
    usedGroupKeys.add(group._key);
    const items: StackDocument["groups"][number]["items"] = [];
    const itemKeys = new Set<string>();
    for (const item of group.items) {
      if (!isRecord(item) || !validKey(item._key) || itemKeys.has(item._key)
        || typeof item.name !== "string" || !item.name.trim() || item.name.length > 120
        || typeof item.href !== "string" || item.href.length > 2048 || !stackWebsite(item.href.trim())
        || (item.icon && (typeof item.icon !== "string" || !icons.has(item.icon)))) {
        return { error: `Check tool names, website URLs, and icons in ${group.key}.` };
      }
      itemKeys.add(item._key);
      items.push({ _key: item._key, name: item.name.trim(), href: item.href.trim(),
        ...(typeof item.icon === "string" && item.icon ? { icon: item.icon } : {}) });
    }
    groups.push({ _key: group._key, key: group.key as StackDocument["groups"][number]["key"], items });
  }

  try {
    await stackClient.withConfig({ token }).patch(stackDocumentId).ifRevisionId(revision).set({ groups }).commit();
  } catch {
    return { error: "Could not save Tech stack. Check Sanity write access or reload if the stack has changed." };
  }

  updateTag(stackCacheTag);
  redirect("/desk/stack?saved=1");
}
