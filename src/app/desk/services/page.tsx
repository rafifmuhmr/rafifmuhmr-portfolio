import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { readServices, serviceWriteToken } from "./service-data";
import { AdminOrderedTable } from "../admin-ordered-table";
import { bulkServiceAction } from "./actions";

export default async function ServicesPage() {
  await requireAdmin();
  const services = await readServices().catch(() => null);
  const addService = <Link href="/desk/services/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add service</Link>;

  return services ? (
    <AdminShell><AdminOrderedTable entries={services} addAction={addService} canWrite={Boolean(serviceWriteToken())}
      singular="service" plural="services" columnLabel="Service" basePath="/desk/services"
      description="Manage the services displayed on your portfolio." bulkAction={bulkServiceAction} /></AdminShell>
  ) : (
    <AdminShell title="Services" description="Manage the services displayed on your portfolio." headingAction={addService}>
      <p role="alert" className="text-sm text-muted-foreground">Could not load services from Sanity. Reload and try again.</p>
    </AdminShell>
  );
}
