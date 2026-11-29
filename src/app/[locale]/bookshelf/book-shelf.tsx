"use client";

import { StarIcon as FilledStar } from "@solar-icons/react/bold";
import { ArrowRightUpIcon, CloseIcon } from "@solar-icons/react/linear";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent } from "@/components/ui/item";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const categories = {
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

type Book = {
  id: string;
  title: string;
  author: string;
  cover: string;
  category: keyof typeof categories;
  description: Record<Locale, string>;
  href?: string;
  rating?: number;
  gramediaRating?: number;
  editorialRating: number;
  widthMm: number;
  heightMm: number;
};

export function BookShelf({ books, locale }: { books: readonly Book[]; locale: Locale }) {
  return (
    <Dialog<Book>>
      {({ payload }) => (
        <>
          <ShelfRows books={books} />
          {payload && <BookDetails book={payload} locale={locale} />}
        </>
      )}
    </Dialog>
  );
}

function BookDetails({ book, locale }: { book: Book; locale: Locale }) {
  const isIndonesian = locale === "id";
  const rating = book.rating ?? book.gramediaRating ?? book.editorialRating;
  const ratingLabel = book.rating !== undefined
    ? (isIndonesian ? "Rating pribadi" : "Personal rating")
    : book.gramediaRating !== undefined
      ? (isIndonesian ? "Rating Gramedia" : "Gramedia rating")
      : (isIndonesian ? "Rating editorial" : "Editorial rating");

  return (
    <DialogContent
      showCloseButton={false}
      overlayClassName="bg-black/50 supports-backdrop-filter:backdrop-blur-sm"
      className="block bg-transparent p-0 ring-0 sm:max-w-2xl"
    >
      <DialogClose
        aria-label={isIndonesian ? "Tutup" : "Close"}
        render={<Button variant="secondary" size="icon" className="absolute top-3 right-3 z-10 cursor-pointer md:top-0 md:right-auto md:left-full md:ml-3" />}
      >
        <CloseIcon aria-hidden />
      </DialogClose>
      <div className="grid max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto overscroll-contain rounded-[16px] border border-border bg-popover p-7 pt-12 shadow-xl sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:items-start sm:gap-8 sm:pt-7">
        <Image
          sizes="192px"
          src={book.cover}
          alt=""
          width={book.widthMm}
          height={book.heightMm}
          className="mx-auto h-auto max-h-48 w-auto max-w-full rounded-[8px] object-contain shadow-lg sm:m-0 sm:max-h-none sm:w-full"
        />
        <div className="flex min-w-0 flex-col gap-5 sm:pr-4 md:pr-0">
          <DialogTitle className="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">{book.title}</DialogTitle>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-2 text-sm">
            <dt className="text-neutral-700 dark:text-neutral-300">{isIndonesian ? "Penulis" : "Author"}</dt>
            <dd>{book.author}</dd>
            <dt className="text-neutral-700 dark:text-neutral-300">{isIndonesian ? "Kategori" : "Category"}</dt>
            <dd>
              <span className="inline-flex min-h-6 items-center rounded-md border border-border bg-muted px-2 text-xs text-foreground">
                {categories[book.category][locale]}
              </span>
            </dd>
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
          </dl>
          <DialogDescription className="leading-6 text-neutral-700 dark:text-neutral-300">{book.description[locale]}</DialogDescription>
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
      </div>
    </DialogContent>
  );
}

function ShelfRows({ books }: { books: readonly Book[] }) {
  return (
    <ul className="grid w-full grid-cols-2 items-end gap-y-16 sm:grid-cols-3 sm:gap-y-24 lg:grid-cols-[repeat(5,minmax(0,1fr))_5rem_repeat(5,minmax(0,1fr))]">
      {books.map((book, index) => (
        <li
          key={book.id}
          className="group/book relative flex min-w-0 justify-center px-1 pb-3 hover:z-10 sm:px-2 lg:col-start-(--shelf-column) max-sm:[&:nth-child(2n+1)>[data-shelf-rail]]:block sm:max-lg:[&:nth-child(3n+1)>[data-shelf-rail]]:block lg:[&:nth-child(5n+1)>[data-shelf-rail]]:block"
          style={{ "--shelf-column": index % 10 + (index % 10 < 5 ? 1 : 2) } as React.CSSProperties}
        >
          <DialogTrigger
            payload={book}
            className="relative z-10 block w-full cursor-pointer rounded-[4px] bg-muted shadow-sm after:absolute after:inset-x-0 after:top-full after:h-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:pointer-fine:group-hover/book:-translate-y-3 pointer-fine:group-hover/book:shadow-[4px_9px_12px_-4px] pointer-fine:group-hover/book:shadow-black/40 dark:pointer-fine:group-hover/book:shadow-black/80"
            style={{ maxWidth: book.widthMm * 0.85 }}
          >
            <Image
              src={book.cover}
              alt={`${book.title} — ${book.author}`}
              width={book.widthMm}
              height={book.heightMm}
              sizes={`(min-width: 1280px) 112px, (min-width: 1024px) 100px, ${Math.ceil(book.widthMm * 0.85)}px`}
              loading={index === 0 ? "eager" : undefined}
              fetchPriority={index === 0 ? "high" : "low"}
              // Serve the small LCP cover directly, avoiding cold image optimization.
              unoptimized={index === 0}
              className="block h-auto w-full rounded-[4px]"
            />
          </DialogTrigger>
          <div
            aria-hidden="true"
            data-shelf-rail
            className="pointer-events-none absolute bottom-0 left-0 hidden h-3 w-[200%] rounded-[4px] bg-linear-to-b from-neutral-200/85 to-neutral-400/85 shadow-[0_6px_12px_-3px] shadow-black/30 sm:w-[300%] lg:w-[500%] dark:from-neutral-600/85 dark:to-neutral-900/85 dark:shadow-black/85"
          />
        </li>
      ))}
    </ul>
  );
}
