import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveFaq } from "../actions";
import { readFaq, faqWriteToken } from "../faq-data";
import { FaqForm } from "./faq-form";

export default async function FaqPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const faq = adding ? undefined : await readFaq(id).catch(() => undefined);
  if (faq === null) notFound();

  return (
    <AdminShell title={adding ? "Add FAQ" : faq?.question?.en || faq?.question?.id || "Edit FAQ"}
      description="Edit the question, answer, and display order.">
      <div className="flex min-w-0 max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link href="/desk/faqs" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> FAQs
        </Link>
        {faq && <AdminDocumentStatus published={Boolean(faq.publishedRevision)} draft={Boolean(faq.draftRevision)} />}
      </div>
      {faq && saved === "draft" && <AdminNotice key={`notice-${faq.draftRevision}`} successTitle="FAQ draft saved." errorTitle="Could not save FAQ." />}
      {faq && saved === "publish" && <AdminNotice key={`notice-${faq.publishedRevision}`} successTitle="FAQ published." errorTitle="Could not publish FAQ." />}
      {faq && saved === "publish-failed" && <AdminNotice key={`notice-${faq.draftRevision}`} successTitle="FAQ published."
        errorTitle="Could not publish FAQ." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || faq ? (
        <FaqForm key={faq?.draftRevision ?? faq?.publishedRevision ?? "new"} faq={faq ?? {}} canWrite={Boolean(faqWriteToken())}
          action={saveFaq.bind(null, faq ? { id, revision: { draft: faq.draftRevision, published: faq.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this FAQ from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
