import Link from "next/link";
import { PencilIcon } from "lucide-react";
import { websitePageEntries } from "@/config/website-pages";
import { client } from "@/sanity/lib/client";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";

async function getPublishedSeoTitles() {
  return client.withConfig({ useCdn: false, perspective: "published" })
    .fetch<{ _id: string; en?: string; id?: string }[]>(
      '*[_type == "pageSeo" && _id in $ids]{_id, "en": en.title, "id": id.title}',
      { ids: websitePageEntries.map(([key]) => `page-seo-${key}`) },
      { cache: "no-store" },
    ).catch(() => null);
}

export default async function WebsitePagesPage() {
  await requireAdmin();
  const seoTitles = await getPublishedSeoTitles();

  return (
    <AdminShell title="Website pages" description="Edit SEO titles and descriptions in English and Indonesian.">
      <Tabs defaultValue="en" className="min-w-0 gap-4">
        <TabsList aria-label="SEO title language">
          <TabsTrigger value="en" type="button" className="px-3">English</TabsTrigger>
          <TabsTrigger value="id" type="button" className="px-3">Indonesian</TabsTrigger>
        </TabsList>
        {(["en", "id"] as const).map((locale) => (
          <TabsContent key={locale} value={locale} className="min-w-0">
            <Card className="min-w-0 scroll-mt-6">
              <CardContent className="min-w-0">
                <Table className="w-full min-w-100 text-left text-sm">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead scope="col" className="py-3 text-foreground pr-4 font-medium">Page</TableHead>
                      <TableHead scope="col" className="py-3 text-foreground pr-4 font-medium">URL</TableHead>
                      <TableHead scope="col" className="py-3 text-foreground font-medium">SEO title</TableHead>
                      <TableHead scope="col" className="py-3 text-foreground font-medium">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {websitePageEntries.map(([key, { label, en, id }]) => (
                      <TableRow key={key}>
                        <TableHead scope="row" className="h-auto py-3 pr-4 font-medium">
                          {label}
                        </TableHead>
                        <TableCell className="py-3 pr-4 whitespace-normal text-muted-foreground">
                          <div className="flex items-center gap-2 whitespace-nowrap">
                            <span>{en}</span>
                            <span aria-hidden="true" className="text-border">|</span>
                            <span>{id}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-3 pr-4 whitespace-normal text-muted-foreground">
                          {seoTitles?.find(({ _id }) => _id === `page-seo-${key}`)?.[locale]?.trim() || (seoTitles ? "Site default" : "Unavailable")}
                        </TableCell>
                        <TableCell className="py-3">
                          <Link
                            href={`/admin/pages/${key}`}
                            prefetch={false}
                            aria-label={`Edit SEO for ${label}`}
                            className={buttonVariants({ variant: "outline", size: "sm", className: "whitespace-nowrap" })}
                          >
                            <PencilIcon aria-hidden="true" />
                            Edit SEO
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </AdminShell>
  );
}
