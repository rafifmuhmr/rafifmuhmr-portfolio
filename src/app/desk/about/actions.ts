"use server";

import { revalidatePath, updateTag } from "next/cache";
import { websitePages } from "@/config/website-pages";
import { profilePhotoTag } from "@/lib/profile-photo";
import { redirect } from "next/navigation";
import { requireAdmin } from "../auth";
import { validateFullBiography, type FullBiography } from "@/lib/about-biography";
import { roleLabelMaxLength, type AboutRole } from "@/lib/about-roles";
import { profileClient, profileId, profileWriteToken, readProfile } from "./profile-data";
import { photoMaxBytes, profileFields, profileLocales } from "./profile-fields";

export async function saveProfile(revision: string, _previous: { error: string } | null, formData: FormData) {
  await requireAdmin();
  const token = profileWriteToken();
  if (!token) return { error: "Configure a Sanity write token on the server." };

  const roleKeys = formData.getAll("roleOrder");
  if (!roleKeys.length || new Set(roleKeys).size !== roleKeys.length) {
    return { error: "Include at least one role with a unique key." };
  }
  const roles: AboutRole[] = [];
  for (const key of roleKeys) {
    if (typeof key !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(key)) {
      return { error: "Invalid role key. Reload and try again." };
    }
    const en = formData.get(`role.${key}.en`);
    const id = formData.get(`role.${key}.id`);
    if (typeof en !== "string" || typeof id !== "string" ||
        !en.trim() || !id.trim() || en.length > roleLabelMaxLength || id.length > roleLabelMaxLength) {
      return { error: "Enter each role in English and Indonesian." };
    }
    roles.push({ _key: key, _type: "aboutRole", en: en.trim(), id: id.trim() });
  }

  const name = formData.get("name");
  if (typeof name !== "string" || !name.trim() || name.length > 120) {
    return { error: "Enter a name of up to 120 characters." };
  }

  const fullBiography: FullBiography = {};
  for (const { key, label, max } of profileFields) {
    const localized: NonNullable<FullBiography[typeof key]> = {};
    for (const locale of profileLocales) {
      const value = formData.get(`${key}.${locale}`);
      try {
        localized[locale] = validateFullBiography(value, max);
      } catch {
        return { error: `Check ${label.toLowerCase()} (${locale.toUpperCase()}). Use up to ${max} characters, valid links, and smaller images. Finish or remove any image placeholder.` };
      }
    }
    fullBiography[key] = localized;
  }

  const photo = formData.get("photo");
  const newPhoto = photo instanceof File && photo.size > 0 ? photo : null;
  const removePhoto = formData.get("removePhoto") === "1" && !newPhoto;
  if (newPhoto && (newPhoto.size > photoMaxBytes || !["image/jpeg", "image/png", "image/webp"].includes(newPhoto.type))) {
    return { error: "Choose a JPG, PNG, or WebP photo up to 5 MB." };
  }

  try {
    const current = await readProfile();
    if (current?._rev !== revision) {
      return { error: "This profile changed since you opened it. Reload before saving." };
    }

    const writer = profileClient.withConfig({ token });
    const patch = writer.patch(profileId).ifRevisionId(revision);
    patch.set({ name: name.trim(), fullBiography, roles });

    if (newPhoto) {
      const asset = await writer.assets.upload("image", Buffer.from(await newPhoto.arrayBuffer()), {
        filename: newPhoto.name,
        contentType: newPhoto.type,
      });
      patch.set({ photo: { _type: "image", asset: { _type: "reference", _ref: asset._id } } });
    } else if (removePhoto) {
      patch.unset(["photo"]);
    }
    await patch.commit();
  } catch {
    return { error: "Could not update the profile in Sanity. Check write access or reload and try again." };
  }

  if (newPhoto || removePhoto) {
    updateTag(profilePhotoTag);
    revalidatePath(websitePages.home.en);
    revalidatePath(websitePages.home.id);
  }
  revalidatePath("/en/about");
  revalidatePath("/id/about");
  redirect("/desk/about?saved=1");
}
