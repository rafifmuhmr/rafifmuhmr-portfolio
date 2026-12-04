import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { projectWriteToken, readProjects } from "./project-data";
import { ProjectsTable } from "./projects-table";

export default async function ProjectsPage() {
  await requireAdmin();
  const projects = await readProjects().catch(() => null);

  const description = "Manage case studies, save drafts, and publish to the portfolio.";
  const addProject = <Link href="/desk/projects/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add project</Link>;

  if (!projects) {
    return (
      <AdminShell title="Projects" description={description} headingAction={addProject}>
        <p role="alert" className="text-sm text-muted-foreground">Could not load projects from Sanity. Reload and try again.</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <ProjectsTable projects={projects} canWrite={Boolean(projectWriteToken())}
        description={description} addProject={addProject} />
    </AdminShell>
  );
}
