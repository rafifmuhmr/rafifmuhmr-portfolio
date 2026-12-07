import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { recognitionLogo } from "@/config/recognition";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { IssuerTable } from "./issuer-table";
import { readRecognitionEntries } from "./recognition-data";
import { recognitionIssuers, recognitionPath } from "./recognition-issuers";

export default async function RecognitionListPage() {
  await requireAdmin();
  const entries = await readRecognitionEntries().catch(() => null);
  const addAction = <Link href={`${recognitionPath}/new`} className={buttonVariants()}><PlusIcon aria-hidden /> Add recognition entry</Link>;

  if (!entries) {
    return (
      <AdminShell title="Recognition" description="Manage credentials by issuer." headingAction={addAction}>
        <p role="alert" className="text-sm text-muted-foreground">Could not load recognition entries from Sanity. Reload and try again.</p>
      </AdminShell>
    );
  }

  const issuers = recognitionIssuers(entries).map(({ key, name, entries }) => ({
    key,
    name,
    logo: entries.find((entry) => entry.logoUrl)?.logoUrl ?? (entries.some((entry) => entry.logoUrl == null) ? recognitionLogo(name) : undefined),
    count: entries.length,
    searchText: entries.flatMap(({ title, category, tags }) => [title, category, ...(tags ?? [])]).join(" "),
  }));

  return <AdminShell><IssuerTable issuers={issuers} addAction={addAction} /></AdminShell>;
}
