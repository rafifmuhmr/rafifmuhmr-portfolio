import Link from "next/link";
import { educationLogo } from "@/config/education";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { readEducationEntries, educationWriteToken } from "./education-data";
import { AdminOrderedTable } from "../admin-ordered-table";
import { bulkEducationAction } from "./actions";

export default async function EducationListPage() {
  await requireAdmin();
  const entries = await readEducationEntries().catch(() => null);
  const addEducation = <Link href="/desk/education/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add education entry</Link>;

  return entries ? (
    <AdminShell><AdminOrderedTable entries={entries.map(({ id, school, order, draftRevision, publishedRevision, degree, fieldOfStudy, logoUrl }) => ({
      id, title: { en: school }, order, draftRevision, publishedRevision,
      logo: { light: logoUrl ?? educationLogo(id) },
      searchText: [degree?.en, degree?.id, fieldOfStudy?.en, fieldOfStudy?.id].join(" "),
    }))} addAction={addEducation} canWrite={Boolean(educationWriteToken())}
      singular="education entry" plural="education entries" heading="Education" columnLabel="School" basePath="/desk/education"
      description="Manage education entries shown on the About page." bulkAction={bulkEducationAction} /></AdminShell>
  ) : (
    <AdminShell title="Education" description="Manage education entries shown on the About page." headingAction={addEducation}>
      <p role="alert" className="text-sm text-muted-foreground">Could not load education entries from Sanity. Reload and try again.</p>
    </AdminShell>
  );
}
