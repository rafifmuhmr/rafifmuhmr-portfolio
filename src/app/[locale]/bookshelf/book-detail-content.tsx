import { StarIcon as FilledStar } from "@solar-icons/react/bold";
import { ArrowRightUpIcon } from "@solar-icons/react/linear";

import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent } from "@/components/ui/item";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";

const categories: Record<string, Record<Locale, string>> = {
  business: { en: "Business", id: "Bisnis" },
  design: { en: "Design", id: "Desain" },
  psychology: { en: "Psychology", id: "Psikologi" },
  fiction: { en: "Fiction", id: "Fiksi" },
  finance: { en: "Finance & Investing", id: "Keuangan & Investasi" },
  creativity: { en: "Creativity", id: "Kreativitas" },
  poetry: { en: "Poetry", id: "Puisi" },
  history: { en: "History & Politics", id: "Sejarah & Politik" },
  crypto: { en: "Crypto", id: "Kripto" },
};

type Locale = "en" | "id";

type Details = {
  title: string;
  author: string;
  category: string;
  description: Partial<Record<Locale, string>>;
  href?: string;
  rating?: number;
  gramediaRating?: number;
  editorialRating?: number;
};

export function BookDetailContent({ book, locale, inDialog = false }: {
  book: Details;
  locale: Locale;
  inDialog?: boolean;
}) {
  const Title = inDialog ? DialogTitle : "h3";
  const Description = inDialog ? DialogDescription : "p";
  const isIndonesian = locale === "id";
  const rating = book.rating ?? book.gramediaRating ?? book.editorialRating;
  const ratingLabel = book.rating !== undefined
    ? (isIndonesian ? "Rating pribadi" : "Personal rating")
    : book.gramediaRating !== undefined
      ? (isIndonesian ? "Rating Gramedia" : "Gramedia rating")
      : (isIndonesian ? "Rating editorial" : "Editorial rating");

  return (
    <div className="flex min-w-0 flex-col gap-5 wrap-anywhere">
      <Title className="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">{book.title}</Title>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-2 text-sm">
        <dt className="text-neutral-700 dark:text-neutral-300">{isIndonesian ? "Penulis" : "Author"}</dt>
        <dd>{book.author}</dd>
        <dt className="text-neutral-700 dark:text-neutral-300">{isIndonesian ? "Kategori" : "Category"}</dt>
        <dd>
          <span className="inline-flex min-h-6 items-center rounded-md border border-border bg-muted px-2 text-xs text-foreground">
            {Object.hasOwn(categories, book.category) ? categories[book.category][locale] : book.category}
          </span>
        </dd>
        {rating !== undefined && <>
          <dt className="text-neutral-700 dark:text-neutral-300">{ratingLabel}</dt>
          <dd>
            <span className="sr-only">{isIndonesian ? `${rating} dari 5` : `${rating} out of 5`}</span>
            <span aria-hidden="true" className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-none">
              <span className="inline-flex gap-0.5">
                {Array.from({ length: 5 }, (_, index) => {
                  const fill = Math.min(1, Math.max(0, rating - index)) * 100;

                  return (
                    <span key={index} className="relative inline-flex size-4">
                      <FilledStar className="block size-4 text-muted-foreground/35" />
                      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill}%` }}>
                        <FilledStar className="block size-4 max-w-none text-yellow-400" />
                      </span>
                    </span>
                  );
                })}
              </span>
              <span className="translate-y-px font-mono text-sm/none text-neutral-700 dark:text-neutral-300">{rating.toFixed(1)}</span>
            </span>
          </dd>
        </>}
      </dl>
      <Description className="text-sm leading-6 text-neutral-700 dark:text-neutral-300">{book.description[locale]}</Description>
      {book.href && (
        <Item variant="muted" className="bg-muted dark:bg-muted/50">
          <ItemContent className="text-neutral-700 dark:text-neutral-300">
            {isIndonesian ? "Cari bukunya" : "Find a copy"}
          </ItemContent>
          <ItemActions>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              aria-label={isIndonesian ? `Lihat buku ${book.title}` : `View book: ${book.title}`}
              render={<a href={book.href} target="_blank" rel="noopener noreferrer" />}
            >
              {isIndonesian ? "Lihat buku" : "View book"}
              <ArrowRightUpIcon aria-hidden="true" />
            </Button>
          </ItemActions>
        </Item>
      )}
    </div>
  );
}
