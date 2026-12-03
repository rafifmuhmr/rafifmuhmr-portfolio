"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "../../auth";
import { getWebsitePage, locales, readSeo, seoClient } from "./seo-data";

export async function saveSeo(key: string, revision: string | null, _previous: string, formData: FormData) {
  await requireAdmin();
  const page = getWebsitePage(key);
  const token = process.env.SANITY_SEO_WRITE_TOKEN?.trim();
  if (!token) return "Set SANITY_SEO_WRITE_TOKEN on the server to enable saving.";

  const values = new Map<string, string>();
  for (const locale of locales) {
    for (const field of ["title", "description"] as const) {
      const name = `${locale}.${field}`;
      const value = formData.get(name);
      if (typeof value !== "string" || value.length > (field === "title" ? 150 : 500)) {
        return "Check the title and description lengths and try again.";
      }
      values.set(name, value.trim());
    }
  }

  try {
    const current = await readSeo(key);
    if ((current?._rev ?? null) !== revision) {
      return "This page changed since you opened it. Reload before saving.";
    }
    const writer = seoClient.withConfig({ token });
    const localized = Object.fromEntries(locales.map((locale) => [locale, {
      ...current?.[locale],
      title: values.get(`${locale}.title`),
      description: values.get(`${locale}.description`),
    }]));
    const id = `page-seo-${key}`;
    if (current) {
      await writer.patch(id).ifRevisionId(current._rev).set(localized).commit();
    } else {
      await writer.create({ _id: id, _type: "pageSeo", ...localized });
    }
  } catch {
    return "Check Sanity access or reload and try again.";
  }

  revalidatePath(page.en);
  revalidatePath(page.id);
  // The Indonesian public URL rewrites to the work route.
  if (key === "work") revalidatePath("/id/work");
  redirect(`/admin/pages/${key}?saved=1`);
}
