import Link from "next/link";
import {
  ArrowRightIcon, ArrowUpRightIcon, BookOpenIcon, BookmarkIcon, BriefcaseIcon,
  FileTextIcon, PlusIcon, UserRoundIcon,
} from "lucide-react";
import { client } from "@/sanity/lib/client";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminShell } from "./admin-shell";
import { adminGroups } from "./admin-groups";
import { requireAdmin } from "./auth";

const types = adminGroups.flatMap(({ items }) => items.map(({ type }) => type));

const highlights = [
  { type: "project", label: "Projects", href: "/desk/projects", icon: BriefcaseIcon },
  { type: "blogArticle", label: "Blog articles", href: "/desk/blog", icon: FileTextIcon },
  { type: "bookmark", label: "Bookmarks", href: "/desk/bookmarks", icon: BookmarkIcon },
  { type: "book", label: "Books", href: "/desk/bookshelf", icon: BookOpenIcon },
];

const quickActions = [
  { label: "Add project", href: "/desk/projects/new" },
  { label: "Add bookmark", href: "/desk/bookmarks/new" },
  { label: "Add book", href: "/desk/bookshelf/new" },
];

const groupIcons = { portfolio: BriefcaseIcon, profile: UserRoundIcon, resources: BookOpenIcon };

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
    <AdminShell title="Dashboard" description="Overview of your portfolio’s published content."
      headingAction={<Link href="/en" target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
        View website <ArrowUpRightIcon aria-hidden />
      </Link>}>
      <section aria-label="Published content" className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {highlights.map(({ type, label, href, icon: Icon }) => (
          <Link key={type} href={href} className="group min-w-0 rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">
            <Card className="h-full transition-colors group-hover:bg-muted/50">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
                <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex items-end justify-between gap-3">
                <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{counts?.[type] ?? "—"}</span>
                <ArrowRightIcon aria-hidden className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      {counts === null && <p role="status" className="text-sm text-muted-foreground">Published counts are temporarily unavailable.</p>}

      <Card>
        <CardHeader><CardTitle><h2>Quick actions</h2></CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {quickActions.map(({ href, label }) => (
            <Link key={href} href={href} className={buttonVariants({ variant: "outline" })}>
              <PlusIcon aria-hidden /> {label}
            </Link>
          ))}
        </CardContent>
      </Card>

      <section aria-labelledby="desk-content-library" className="grid min-w-0 gap-4">
        <h2 id="desk-content-library" className="text-lg font-semibold tracking-tight">Content library</h2>
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {adminGroups.map(({ id, title, description, editor, items }) => {
            const Icon = groupIcons[id];
            return (
              <Card key={id} id={id} className="min-w-0 scroll-mt-6">
                <CardHeader>
                  <CardTitle><h3 className="flex items-center gap-2"><Icon aria-hidden className="size-4 text-muted-foreground" />{title}</h3></CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y divide-border">
                    {editor && (
                      <li>
                        <Link href={editor.href} className="group flex min-h-10 items-center justify-between gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-ring">
                          <span className="group-hover:underline">{editor.label}</span>
                          <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                        </Link>
                      </li>
                    )}
                    {items.map(({ type, label, studioId, href }) => (
                      <li key={type} id={`content-${type}`} className="scroll-mt-6">
                        <Link href={href ?? `/studio/structure/${studioId ?? type}`} prefetch={false}
                          className="group flex min-h-10 items-center justify-between gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-ring">
                          <span className="group-hover:underline">{label}</span>
                          <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </AdminShell>
  );
}
