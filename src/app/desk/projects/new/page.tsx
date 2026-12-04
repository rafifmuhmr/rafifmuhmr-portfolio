import Link from "next/link";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveProject } from "../[id]/actions";
import { ProjectForm } from "../[id]/project-form";
import { projectWriteToken } from "../project-data";
import type { EditableProject } from "../project-fields";

const newProject: EditableProject = {
  id: "", title: null, category: null, year: null, coverUrl: null,
  published: false, draft: false, subtitle: null, description: null,
  draftRevision: null, publishedRevision: null,
};

export default async function NewProjectPage() {
  await requireAdmin();
  return (
    <AdminShell title="Add project" description="Add project details and a case study, then save a draft or publish.">
      <div>
        <Link href="/desk/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Projects
        </Link>
      </div>
      <ProjectForm project={newProject} canSave={Boolean(projectWriteToken())} action={saveProject.bind(null, null, null)} />
    </AdminShell>
  );
}
