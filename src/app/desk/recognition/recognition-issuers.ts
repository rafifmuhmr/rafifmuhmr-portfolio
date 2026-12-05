import type { RecognitionRecord } from "./recognition-fields";

export const recognitionPath = "/desk/recognition";

export function issuerKey(issuer?: string) {
  return issuer?.trim().replace(/\s+/g, " ").toLowerCase() ?? "";
}

export function issuerPath(issuer?: string) {
  return `${recognitionPath}/issuers?issuer=${encodeURIComponent(issuerKey(issuer))}`;
}

export function recognitionIssuers(entries: RecognitionRecord[]) {
  const groups = new Map<string, { key: string; name: string; entries: RecognitionRecord[] }>();
  for (const entry of entries) {
    const key = issuerKey(entry.issuer);
    const group = groups.get(key);
    if (group) group.entries.push(entry);
    else groups.set(key, { key, name: entry.issuer?.trim().replace(/\s+/g, " ") || "", entries: [entry] });
  }
  return [...groups.values()];
}
