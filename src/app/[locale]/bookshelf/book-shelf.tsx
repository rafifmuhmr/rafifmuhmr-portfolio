"use client";

import { CloseIcon } from "@solar-icons/react/linear";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { BookDetailContent } from "./book-detail-content";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";

type Locale = "en" | "id";

type Book = {
  id: string;
  title: string;
  author: string;
  cover: string;
  category: string;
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
        <BookDetailContent book={book} locale={locale} inDialog />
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
