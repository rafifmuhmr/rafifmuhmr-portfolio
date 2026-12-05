export function slugFromTitle(title: string, maxLength: number) {
  return title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-/, "").slice(0, maxLength).replace(/-$/, "");
}
