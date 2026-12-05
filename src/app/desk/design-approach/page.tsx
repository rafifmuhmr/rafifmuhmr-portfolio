import { AdminNotice } from "../admin-notice";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { saveApproach } from "./actions";
import { ApproachForm } from "./approach-form";
import { approachWriteToken, readApproach } from "./data";

export default async function DesignApproachPage({ searchParams }: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [approach, { saved }] = await Promise.all([readApproach().catch(() => null), searchParams]);

  return (
    <AdminShell title="Design approach" description="Edit the About page introduction and design principles in English and Indonesian.">
      {approach && saved === "1" && <AdminNotice key={`notice-${approach._rev}`} successTitle="Design approach saved." errorTitle="Could not save Design approach." />}
      {approach ? <ApproachForm key={`form-${approach._rev}`} approach={approach} canSave={Boolean(approachWriteToken())}
        action={saveApproach.bind(null, approach._rev)} />
        : <p role="alert" className="text-sm text-destructive">Could not load Design approach from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
