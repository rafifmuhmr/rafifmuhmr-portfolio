import Link from "next/link";
import { client } from "@/sanity/lib/client";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminContentTabs } from "./admin-content-tabs";
import { AdminShell } from "./admin-shell";
import { adminGroups } from "./admin-groups";
import { requireAdmin } from "./auth";

const types = adminGroups.flatMap(({ items }) => items.map(({ type }) => type));

async function getPublishedCounts() {
  try {
    const query = `{${types.map((type) => `"${type}": count(*[_type == "${type}"])`).join(",")}}`;
    return await client.withConfig({ useCdn: false, perspective: "published" })
      .fetch<Record<string, number>>(query, {}, { cache: "no-store" });
  } catch {
    console.error("Could not load published content counts for the admin dashboard");
    return null;
  }
}

export default async function AdminPage() {
  await requireAdmin();
  const counts = await getPublishedCounts();

  return (
    <AdminShell title="Portfolio admin" description="Manage website content and open collections in Sanity Studio.">
    {counts === null && (
      <p role="status" className="text-sm text-muted-foreground">Published counts are temporarily unavailable.</p>
    )}

    <AdminContentTabs panels={Object.fromEntries(adminGroups.map(({ id, title, description, editor, items }) => [id,
      <Card key={id} id={id} className="scroll-mt-6">
        <CardHeader>
          <CardTitle><h2>{title}</h2></CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {editor && (
              <li className="flex min-h-12 items-center justify-between gap-4 text-sm">
                <span>{editor.label}</span>
                <Link href={editor.href} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Edit profile
                </Link>
              </li>
            )}
            {items.map(({ type, label, studioId, href }) => (
              <li key={type} id={`content-${type}`} className="scroll-mt-6 flex min-h-12 items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-sm">
                  <span>{label}</span>
                  {counts && <span className="font-mono text-muted-foreground">{counts[type] ?? 0}</span>}
                </div>
                <Link
                  href={href ?? `/studio/structure/${studioId ?? type}`}
                  prefetch={false}
                  aria-label={href ? `Manage ${label}` : `Open ${label} in Studio`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  {href ? "Manage projects" : "Open in Studio"}
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    ]))} />
    </AdminShell>
  );
}
