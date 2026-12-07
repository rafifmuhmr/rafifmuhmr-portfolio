import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveService } from "../actions";
import { readService, serviceWriteToken } from "../service-data";
import { ServiceForm } from "./service-form";

export default async function ServicePage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const service = adding ? undefined : await readService(id).catch(() => undefined);
  if (service === null) notFound();

  return (
    <AdminShell title={adding ? "Add service" : service?.title?.en || service?.title?.id || "Edit service"}
      description="Manage the service description, deliverables, and display settings.">
      <div className="flex min-w-0 max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link href="/desk/services" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Services
        </Link>
        {service && <AdminDocumentStatus published={Boolean(service.publishedRevision)} draft={Boolean(service.draftRevision)} />}
      </div>
      {service && saved === "draft" && <AdminNotice key={`notice-${service.draftRevision}`} successTitle="Service draft saved." errorTitle="Could not save service." />}
      {service && saved === "publish" && <AdminNotice key={`notice-${service.publishedRevision}`} successTitle="Service published." errorTitle="Could not publish service." />}
      {service && saved === "publish-failed" && <AdminNotice key={`notice-${service.draftRevision}`} successTitle="Service published."
        errorTitle="Could not publish service." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || service ? (
        <ServiceForm key={service?.draftRevision ?? service?.publishedRevision ?? "new"} service={service ?? {}} canWrite={Boolean(serviceWriteToken())}
          action={saveService.bind(null, service ? { id, revision: { draft: service.draftRevision, published: service.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this service from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
