import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { createClient } from "@sanity/client";
import { educationLogo } from "../src/config/education";
import { experienceLogos } from "../src/config/experience";
import { recognitionLogo } from "../src/config/recognition";

type LogoDocument = {
  _id: string;
  _rev: string;
  _type: string;
  issuer?: string;
  hasLogo: boolean;
  hasDarkLogo: boolean;
  hideDefaultLogo?: boolean;
  hideDefaultLogoDark?: boolean;
};

const apply = process.argv.includes("--apply");
const token = process.env.SANITY_IMPORT_TOKEN || process.env.SANITY_SEO_WRITE_TOKEN;
if (!token) throw new Error("Set SANITY_IMPORT_TOKEN or SANITY_SEO_WRITE_TOKEN locally.");

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2025-02-19",
  useCdn: false,
  perspective: "raw",
  token,
});
const documents = await client.fetch<LogoDocument[]>(`
  *[_type in ["experience", "education", "recognition"] && !(_id in path("versions.**"))]{
    _id, _rev, _type, issuer, hideDefaultLogo, hideDefaultLogoDark,
    "hasLogo": defined(logo.asset._ref), "hasDarkLogo": defined(logoDark.asset._ref)
  }`);
const changes = documents.flatMap((document) => {
  const id = document._id.replace(/^drafts\./, "");
  const logos = document._type === "experience" ? experienceLogos(id.replace(/^experience-/, ""))
    : { light: document._type === "education" ? educationLogo(id) : recognitionLogo(document.issuer ?? ""), dark: undefined };
  const light = !document.hasLogo && !document.hideDefaultLogo ? logos.light : undefined;
  const dark = !document.hasDarkLogo &&
    !document.hideDefaultLogo && !document.hideDefaultLogoDark ? logos.dark : undefined;
  return light || dark ? [{ document, light, dark }] : [];
});

const sources = new Map<string, Buffer>();
for (const { light, dark } of changes) {
  for (const path of [light, dark]) {
    if (path && !sources.has(path)) sources.set(path, await readFile(`public${path}`));
  }
}
console.log(`${changes.length} documents, ${sources.size} original files`);
if (!apply || !changes.length) process.exit(0);

const references = new Map<string, { _type: string; asset: { _type: string; _ref: string } }>();
for (const [path, bytes] of sources) {
  const asset = await client.assets.upload("image", bytes, { filename: basename(path) });
  const response = await fetch(asset.url);
  if (!response.ok || !bytes.equals(Buffer.from(await response.arrayBuffer()))) {
    console.warn(`Skipped ${path}. The CDN response did not match the original bytes (HTTP ${response.status}).`);
    continue;
  }
  references.set(path, { _type: "image", asset: { _type: "reference", _ref: asset._id } });
}

const verified = changes.filter(({ light, dark }) => [light, dark].every((path) => !path || references.has(path)));
if (!verified.length) process.exit(1);
const transaction = client.transaction();
for (const { document, light, dark } of verified) {
  transaction.patch(document._id, (patch) => patch.ifRevisionId(document._rev).setIfMissing({
    ...(light ? { logo: references.get(light)! } : {}),
    ...(dark ? { logoDark: references.get(dark)! } : {}),
  }));
}
await transaction.commit({ visibility: "sync" });
console.log(`Verified original bytes and updated ${verified.length} of ${changes.length} documents.`);
