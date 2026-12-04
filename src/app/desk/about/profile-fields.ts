import type { Biography, FullBiography } from "@/lib/about-biography";
import type { AboutRole, RoleId, RoleOrder } from "@/lib/about-roles";

export const profileFields = [
  { key: "intro", label: "Introduction", max: 3000 },
  { key: "journey", label: "Career journey", max: 3000 },
  { key: "personal", label: "Outside work", max: 3000 },
] as const;

export const profileLocales = ["en", "id"] as const;
export const photoMaxBytes = 5 * 1024 * 1024;

export type ProfileLocale = (typeof profileLocales)[number];
export type ProfileField = (typeof profileFields)[number]["key"];
export type Profile = Record<ProfileField | RoleId, Record<ProfileLocale, string>> & {
  _rev: string;
  name: string;
  fullBiography?: FullBiography | null;
  biography?: Biography | null;
  photoUrl: string | null;
  roles?: AboutRole[] | null;
  roleOrder?: RoleOrder | null;
};
