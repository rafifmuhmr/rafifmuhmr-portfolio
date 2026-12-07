import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { projectWriteToken, readProject } from "../project-data";
import { saveProject } from "./actions";
import { ProjectForm } from "./project-form";

export default async function ProjectPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const project = await readProject(id).catch(() => undefined);
  if (project === null) notFound();

  return (
    <AdminShell title={project?.title || "Edit project"} description="Edit project details, images, and the case study in both languages.">
      <div className="flex min-w-0 max-w-3xl xl:max-w-[71.5rem] flex-wrap items-center justify-between gap-3">
        <Link href="/desk/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Projects
        </Link>
        {project && <AdminDocumentStatus {...project} />}
      </div>
      {saved === "draft" && <AdminNotice successTitle="Draft saved." errorTitle="Could not save draft." />}
      {saved === "publish" && <AdminNotice successTitle="Project published." errorTitle="Could not publish project." />}
      {saved === "publish-failed" && <AdminNotice
        error="The draft was saved. Check the required case study fields, Sanity permissions, and whether another editor published changes."
        successTitle="Project published." errorTitle="Could not publish project." />}
      {project ? (
        <ProjectForm key={project.draftRevision ?? project.publishedRevision} project={project} canSave={Boolean(projectWriteToken())}
          action={saveProject.bind(null, id, { draft: project.draftRevision, published: project.publishedRevision })} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this project from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
