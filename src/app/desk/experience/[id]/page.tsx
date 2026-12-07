import Link from "next/link";
import { experienceLogos } from "@/config/experience";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveExperience } from "../actions";
import { readExperience, experienceWriteToken } from "../experience-data";
import { ExperienceForm } from "./experience-form";

export default async function ExperiencePage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const experience = adding ? undefined : await readExperience(id).catch(() => undefined);
  if (experience === null) notFound();

  return (
    <AdminShell title={adding ? "Add experience" : experience?.companyName || "Edit experience"}
      description="Manage company details and localized positions.">
      <div className="flex min-w-0 max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link href="/desk/experience" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Work experience
        </Link>
        {experience && <AdminDocumentStatus published={Boolean(experience.publishedRevision)} draft={Boolean(experience.draftRevision)} />}
      </div>
      {experience && saved === "draft" && <AdminNotice key={`notice-${experience.draftRevision}`} successTitle="Experience draft saved." errorTitle="Could not save experience." />}
      {experience && saved === "publish" && <AdminNotice key={`notice-${experience.publishedRevision}`} successTitle="Experience published." errorTitle="Could not publish experience." />}
      {experience && saved === "publish-failed" && <AdminNotice key={`notice-${experience.draftRevision}`} successTitle="Experience published."
        errorTitle="Could not publish experience." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || experience ? (
        <ExperienceForm key={experience?.draftRevision ?? experience?.publishedRevision ?? "new"} experience={experience ?? {}}
          defaultLogos={experienceLogos(id.replace(/^experience-/, ""), experience?.logoUrl)} canWrite={Boolean(experienceWriteToken())}
          action={saveExperience.bind(null, experience ? { id, revision: { draft: experience.draftRevision, published: experience.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this experience from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
