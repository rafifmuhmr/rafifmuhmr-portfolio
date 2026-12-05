import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminOrderedTable } from "../../admin-ordered-table";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { bulkRecognitionAction } from "../actions";
import { readRecognitionEntries, recognitionWriteToken } from "../recognition-data";
import { issuerKey, recognitionIssuers, recognitionPath } from "../recognition-issuers";

export default async function RecognitionIssuerPage({ searchParams }: {
  searchParams: Promise<{ issuer?: string | string[] }>;
}) {
  await requireAdmin();
  const { issuer } = await searchParams;
  if (typeof issuer !== "string") notFound();

  const entries = await readRecognitionEntries().catch(() => null);
  const group = entries && recognitionIssuers(entries).find(({ key }) => key === issuerKey(issuer));
  const navigation = <div><Link href={recognitionPath} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
    <ArrowLeftIcon size={16} aria-hidden /> All issuers
  </Link></div>;

  if (!group) {
    return (
      <AdminShell title={entries ? "No recognition entries" : "Recognition"} description="Manage credentials by issuer.">
        {navigation}
        <p role="status" className="text-sm text-muted-foreground">
          {entries ? "This issuer has no recognition entries." : "Could not load recognition entries from Sanity. Reload and try again."}
        </p>
      </AdminShell>
    );
  }

  const addAction = <Link href={{ pathname: `${recognitionPath}/new`, query: { issuer: group.key } }} className={buttonVariants()}>
    <PlusIcon aria-hidden /> Add recognition entry
  </Link>;

  return (
    <AdminShell>
      <AdminOrderedTable entries={group.entries.map(({ id, title, order, draftRevision, publishedRevision, category, tags }) => ({
        id, title: { en: title }, order, draftRevision, publishedRevision,
        searchText: [category, ...(tags ?? [])].join(" "),
      }))} addAction={addAction} canWrite={Boolean(recognitionWriteToken())} navigation={navigation}
        singular="recognition entry" plural="recognition entries" heading={group.name || "No issuer"} columnLabel="Recognition"
        basePath={recognitionPath} description="Manage certificates, awards, and trademarks for this issuer." bulkAction={bulkRecognitionAction} />
    </AdminShell>
  );
}
