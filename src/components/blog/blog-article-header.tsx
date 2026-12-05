import { Separator } from "@/components/ui/separator";
import type { BlogLocale } from "@/config/blog";

export function BlogArticleHeader({ category, title, description, date, locale, readTime, preview = false }: {
  category: string;
  title: string;
  description: string;
  date: string;
  locale: BlogLocale;
  readTime: string;
  preview?: boolean;
}) {
  const Heading = preview ? "h2" : "h1";
  const publicationDate = new Date(`${date}T00:00:00Z`);
  const formattedDate = Number.isFinite(publicationDate.getTime())
    ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
        day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
      }).format(publicationDate)
    : "";

  return (
    <>
      {category && <span className="inline-flex h-6 items-center justify-self-start rounded-md border border-border bg-muted/50 px-2 text-xs font-medium text-muted-foreground">{category}</span>}
      <div className={preview ? "space-y-2" : "space-y-4"}>
        <Heading className={preview
          ? "text-2xl font-medium leading-tight tracking-tight wrap-break-word"
          : "text-3xl font-medium leading-tight tracking-tight wrap-break-word sm:text-4xl lg:text-5xl"}>{title}</Heading>
        {description && <p className={preview
          ? "text-sm leading-6 text-muted-foreground"
          : "text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"}>{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
        {formattedDate && <>
          <time dateTime={date}>{formattedDate}</time>
          <Separator orientation="vertical" className="h-4 self-center!" />
        </>}
        <span>{readTime}</span>
      </div>
    </>
  );
}
