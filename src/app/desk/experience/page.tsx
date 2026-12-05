import Link from "next/link";
import { experienceLogos } from "@/config/experience";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { readExperiences, experienceWriteToken } from "./experience-data";
import { AdminOrderedTable } from "../admin-ordered-table";
import { bulkExperienceAction } from "./actions";

export default async function ExperienceListPage() {
  await requireAdmin();
  const entries = await readExperiences().catch(() => null);
  const addExperience = <Link href="/desk/experience/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add experience</Link>;

  return entries ? (
    <AdminShell><AdminOrderedTable entries={entries.map(({ id, companyName, order, draftRevision, publishedRevision, positions, logoUrl, logoDarkUrl }) => ({
      id, title: { en: companyName }, order, draftRevision, publishedRevision,
      logo: experienceLogos(id.replace(/^experience-/, ""), logoUrl, logoDarkUrl),
      searchText: positions?.flatMap(({ title }) => [title?.en, title?.id]).join(" "),
    }))} addAction={addExperience} canWrite={Boolean(experienceWriteToken())}
      singular="experience" plural="experiences" heading="Work experience" columnLabel="Company" basePath="/desk/experience"
      description="Manage companies and positions shown on the About page." bulkAction={bulkExperienceAction} /></AdminShell>
  ) : (
    <AdminShell title="Work experience" description="Manage companies and positions shown on the About page." headingAction={addExperience}>
      <p role="alert" className="text-sm text-muted-foreground">Could not load work experience from Sanity. Reload and try again.</p>
    </AdminShell>
  );
}
