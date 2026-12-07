import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveEducation } from "../actions";
import { readEducation, educationWriteToken } from "../education-data";
import { EducationForm } from "./education-form";

export default async function EducationPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const education = adding ? undefined : await readEducation(id).catch(() => undefined);
  if (education === null) notFound();

  return (
    <AdminShell title={adding ? "Add education entry" : education?.school || "Edit education entry"}
      description="Edit school details, academic period, and education content in both languages.">
      <div className="flex min-w-0 max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link href="/desk/education" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Education
        </Link>
        {education && <AdminDocumentStatus published={Boolean(education.publishedRevision)} draft={Boolean(education.draftRevision)} />}
      </div>
      {education && saved === "draft" && <AdminNotice key={`notice-${education.draftRevision}`} successTitle="Education draft saved." errorTitle="Could not save education." />}
      {education && saved === "publish" && <AdminNotice key={`notice-${education.publishedRevision}`} successTitle="Education published." errorTitle="Could not publish education." />}
      {education && saved === "publish-failed" && <AdminNotice key={`notice-${education.draftRevision}`} successTitle="Education published."
        errorTitle="Could not publish education." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || education ? (
        <EducationForm key={education?.draftRevision ?? education?.publishedRevision ?? "new"} education={education ?? {}} canWrite={Boolean(educationWriteToken())}
          action={saveEducation.bind(null, education ? { id, revision: { draft: education.draftRevision, published: education.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this education from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
