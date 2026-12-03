import Link from "next/link";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { site } from "@/config/site";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveSeo } from "./actions";
import { SeoNotice } from "./seo-notice";
import { SeoForm } from "./seo-form";
import { getWebsitePage, readSeo } from "./seo-data";

export default async function EditSeoPage({ params, searchParams }: { params: Promise<{ page: string }>; searchParams: Promise<{ saved?: string | string[] }> }) {
  await requireAdmin();
  const { page: key } = await params;
  const page = getWebsitePage(key);
  const [seo, { saved }] = await Promise.all([readSeo(key).catch(() => undefined), searchParams]);
  return (
    <AdminShell title={page.label} description="Leave a field empty to use the page default.">
      {saved === "1" && seo && <SeoNotice key={seo._rev} />}
      <div className="grid max-w-5xl gap-6">
        <div>
          <Link href="/admin/pages" className="inline-flex items-center gap-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
            Website pages
          </Link>
        </div>
        {seo === undefined ? (
          <p role="alert" className="text-sm text-destructive">Could not load SEO settings. Reload the page to try again.</p>
        ) : (
          <SeoForm
            initial={{
              en: { title: seo?.en?.title, description: seo?.en?.description },
              id: { title: seo?.id?.title, description: seo?.id?.description },
            }}
            urls={{ en: new URL(page.en, site.url).href, id: new URL(page.id, site.url).href }}
            siteName={site.name}
            action={saveSeo.bind(null, key, seo?._rev ?? null)}
          />
        )}
      </div>
    </AdminShell>
  );
}
