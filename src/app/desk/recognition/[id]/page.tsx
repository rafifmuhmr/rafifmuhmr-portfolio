import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveRecognition } from "../actions";
import { readRecognition, readRecognitionEntries, recognitionWriteToken } from "../recognition-data";
import { issuerKey, issuerPath, recognitionIssuers, recognitionPath } from "../recognition-issuers";
import { RecognitionForm } from "./recognition-form";

export default async function RecognitionPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; issuer?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved, issuer }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const recognition = adding ? undefined : await readRecognition(id).catch(() => undefined);
  if (recognition === null) notFound();
  const initialIssuer = adding && typeof issuer === "string"
    ? recognitionIssuers(await readRecognitionEntries().catch(() => [])).find(({ key }) => key === issuerKey(issuer))
    : undefined;
  const parent = recognition?.issuer ?? initialIssuer?.name;

  return (
    <AdminShell title={adding ? "Add recognition entry" : recognition?.title || "Edit recognition entry"}
      description="Edit issuer details, category, issue month, and credential information.">
      <div className="flex min-w-0 max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link href={parent !== undefined ? issuerPath(parent) : recognitionPath} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> {parent || "Recognition"}
        </Link>
        {recognition && <AdminDocumentStatus published={Boolean(recognition.publishedRevision)} draft={Boolean(recognition.draftRevision)} />}
      </div>
      {recognition && saved === "draft" && <AdminNotice key={`notice-${recognition.draftRevision}`} successTitle="Recognition draft saved." errorTitle="Could not save recognition." />}
      {recognition && saved === "publish" && <AdminNotice key={`notice-${recognition.publishedRevision}`} successTitle="Recognition published." errorTitle="Could not publish recognition." />}
      {recognition && saved === "publish-failed" && <AdminNotice key={`notice-${recognition.draftRevision}`} successTitle="Recognition published."
        errorTitle="Could not publish recognition." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || recognition ? (
        <RecognitionForm key={recognition?.draftRevision ?? recognition?.publishedRevision ?? "new"} recognition={recognition ?? { issuer: initialIssuer?.name }} canWrite={Boolean(recognitionWriteToken())}
          action={saveRecognition.bind(null, recognition ? { id, revision: { draft: recognition.draftRevision, published: recognition.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this recognition from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
