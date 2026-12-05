"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { approachLocales, designApproachId, designApproachTag, type ApproachCopy } from "@/lib/design-approach";
import { projectNarrativeText, readProjectNarrative } from "@/lib/project-narrative";
import { requireAdmin } from "../auth";
import { approachClient, approachWriteToken, readApproach } from "./data";

type SaveResult = { error: string };

export async function saveApproach(revision: string, _previous: SaveResult | null, form: FormData): Promise<SaveResult> {
  await requireAdmin();
  const token = approachWriteToken();
  if (!token) return { error: "Design approach editing is unavailable." };

  function readText(name: string) {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  }
  const keys = form.getAll("step");
  if (!keys.length) return { error: "Add at least one design principle." };
  if (keys.some((key) => typeof key !== "string" || !/^[\w-]{1,128}$/.test(key)) || new Set(keys).size !== keys.length) {
    return { error: "Reload and try again. The principle list has invalid keys." };
  }
  const localized = (name: string) => Object.fromEntries(approachLocales.map((locale) => [locale, readText(`${name}.${locale}`)]));
  const heading = localized("heading");
  const description = localized("description");
  if (approachLocales.some((locale) => !heading[locale] || !description[locale])) {
    return { error: "Enter the section heading and description in both languages." };
  }

  const steps = [];
  for (const [index, key] of keys.entries()) {
    const title = localized(`step.${key}.title`);
    const stepDescription: ApproachCopy = {};
    const descriptionRich: ApproachCopy = {};
    for (const locale of approachLocales) {
      const document = readProjectNarrative(form.get(`narrative.step.${key}.description.${locale}`));
      const text = document ? projectNarrativeText(document).trim() : "";
      if (!title[locale] || !document || !text) {
        return { error: `Enter a title and valid description for principle ${index + 1} (${locale.toUpperCase()}).` };
      }
      stepDescription[locale] = text;
      descriptionRich[locale] = JSON.stringify(document);
    }
    steps.push({ _key: key, _type: "approachStep", title, description: stepDescription, descriptionRich });
  }

  try {
    const current = await readApproach();
    if (current?._rev !== revision) return { error: "Design approach changed since you opened it. Reload before saving." };
    await approachClient.withConfig({ token }).patch(designApproachId).ifRevisionId(revision)
      .set({ heading, description, steps }).commit();
  } catch {
    return { error: "Could not save Design approach. Check Sanity write access or reload and try again." };
  }

  updateTag(designApproachTag);
  redirect("/desk/design-approach?saved=1");
}
