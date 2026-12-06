"use client";

import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

export function AdminPagination({ page, pageCount, pending, changePage }: {
  page: number;
  pageCount: number;
  pending: boolean;
  changePage: (index: number) => void;
}) {
  const pageNumbers = [...new Set([0, page - 1, page, page + 1, pageCount - 1])]
    .filter((index) => index >= 0 && index < pageCount).sort((a, b) => a - b);

  return (
    <Pagination className="m-0 w-auto">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious asButton disabled={page === 0 || pending} onClick={() => changePage(page - 1)} />
        </PaginationItem>
        {pageNumbers.flatMap((index, position) => {
          const item = <PaginationItem key={index}>
            <PaginationLink asButton isActive={page === index} disabled={pending} aria-label={`Page ${index + 1}`}
              onClick={() => { if (index !== page) changePage(index); }}>{index + 1}</PaginationLink>
          </PaginationItem>;
          return index - (pageNumbers[position - 1] ?? index) > 1
            ? [<PaginationItem key={`gap-${index}`}><PaginationEllipsis /></PaginationItem>, item]
            : [item];
        })}
        <PaginationItem>
          <PaginationNext asButton disabled={page + 1 === pageCount || pending} onClick={() => changePage(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
