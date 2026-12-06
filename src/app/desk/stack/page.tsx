import { getTranslations } from "next-intl/server";
import { stackGroups } from "@/config/stack";
import { AdminNotice } from "../admin-notice";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { saveStack } from "./actions";
import { readStack, stackWriteToken } from "./data";
import { StackForm } from "./stack-form";

export default async function TechStackPage({ searchParams }: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [stack, { saved }, t] = await Promise.all([
    readStack().catch(() => null),
    searchParams,
    getTranslations({ locale: "en", namespace: "Stack" }),
  ]);
  const labels = Object.fromEntries(stackGroups.map(({ key }) => [key, t(`categories.${key}`)]));

  return (
    <AdminShell title="Tech stack" description="Edit and reorder the categories and tools displayed on your portfolio.">
      {stack && saved === "1" && <AdminNotice key={`notice-${stack._rev}`} successTitle="Tech stack saved." errorTitle="Could not save Tech stack." />}
      {stack ? <StackForm key={stack._rev} groups={stack.groups} labels={labels} canSave={Boolean(stackWriteToken())}
        action={saveStack.bind(null, stack._rev)} />
        : <p role="alert" className="text-sm text-destructive">Could not load the published Tech stack from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
