"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronDownIcon, PencilIcon, SearchIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AdminNotice } from "./admin-notice";
import { AdminDocumentStatus } from "./admin-document-status";
import { AdminHeading } from "./admin-heading";

const pageSize = 10;
type Intent = "publish" | "unpublish" | "delete";
type Entry = {
  id: string;
  title?: Partial<Record<"en" | "id", string>>;
  order?: number;
  searchText?: string;
  category?: string;
  logo?: { light?: string; dark?: string };
  publishedRevision: string | null;
  draftRevision: string | null;
};

export function AdminOrderedTable({ entries, addAction, canWrite, singular, plural, heading, description, columnLabel, basePath, bulkAction, navigation, showCategory = false }: {
  entries: Entry[];
  addAction: ReactNode;
  canWrite: boolean;
  singular: string;
  plural: string;
  heading?: string;
  description: string;
  columnLabel: string;
  basePath: string;
  navigation?: ReactNode;
  showCategory?: boolean;
  bulkAction: (intent: Intent, ids: string[]) => Promise<{ changed: number; failed: number; incomplete: number; error?: string }>;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [selection, setSelection] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState<{ key: number; title: string; error?: string }>();
  const [pending, startTransition] = useTransition();
  const query = search.trim().toLowerCase();
  const filtered = entries.filter(({ title, searchText }) => [title?.en, title?.id, searchText].join(" ").toLowerCase().includes(query));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const pageNumbers = [...new Set([0, page - 1, page, page + 1, pageCount - 1])]
    .filter((index) => index >= 0 && index < pageCount).sort((a, b) => a - b);
  const selected = visible.filter(({ id }) => selection.includes(id)).map(({ id }) => id);

  function changePage(index: number) {
    setPageIndex(index);
    setSelection([]);
  }

  function run(intent: Intent) {
    setConfirmDelete(false);
    startTransition(async () => {
      try {
        const result = await bulkAction(intent, selected);
        const verb = { publish: "published", unpublish: "unpublished", delete: "deleted" }[intent];
        const changes = `${result.changed} ${result.changed === 1 ? singular : plural} ${verb}.`;
        const error = result.error || [
          result.failed ? `${result.failed} failed. Reload and try again.` : "",
          result.incomplete ? `${result.incomplete} need required fields before publishing.` : "",
        ].filter(Boolean).join(" ");
        setNotice({
          key: Date.now(),
          title: result.changed ? changes : `No ${plural} needed this action.`,
          error: error && [result.changed ? changes : "", error].filter(Boolean).join(" "),
        });
        setSelection([]);
        if (result.changed) router.refresh();
      } catch {
        setNotice({ key: Date.now(), title: "", error: "Reload and try again." });
      }
    });
  }

  return (
    <>
      <AdminHeading title={heading ?? (plural[0].toUpperCase() + plural.slice(1))} description={description} action={
        <div className="flex items-center gap-2 lg:gap-3">
          <InputGroup className="min-w-0 flex-1 lg:w-64">
            <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
            <InputGroupInput aria-label={`Search ${plural}`} placeholder={`Search ${plural}…`} value={search} disabled={pending}
              onChange={(event) => { setSearch(event.target.value); changePage(0); }} />
          </InputGroup>
          {addAction}
        </div>
      } />
      {navigation}
      <div className="grid min-w-0 gap-4">
        {notice && <AdminNotice key={notice.key} successTitle={notice.title} errorTitle="Could not complete the action." error={notice.error} />}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">{selected.length} selected · Select all applies to this page</p>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}
              disabled={!canWrite || !selected.length || pending} aria-label={`Bulk ${singular} actions`}>
              {pending ? "Working…" : "Actions"} <ChevronDownIcon aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => run("publish")}>Publish</DropdownMenuItem>
              <DropdownMenuItem onClick={() => run("unpublish")}>Unpublish</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Card className="min-w-0">
          <CardContent>
            <Table className={showCategory ? "min-w-[44rem] table-fixed" : "min-w-[30rem]"}>
              {showCategory && <colgroup>
                <col className="w-10" />
                <col />
                <col className="w-[17%]" />
                <col className="w-[19%]" />
                <col className="w-[16%]" />
                <col className="w-[14%]" />
              </colgroup>}
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="w-10">
                    <Checkbox aria-label={`Select all ${plural} on this page`} checked={visible.length > 0 && selected.length === visible.length}
                      indeterminate={selected.length > 0 && selected.length < visible.length} disabled={!visible.length || pending}
                      onCheckedChange={(checked) => setSelection(checked ? visible.map(({ id }) => id) : [])} />
                  </TableHead>
                  <TableHead scope="col">{columnLabel}</TableHead>
                  {showCategory && <TableHead scope="col">Category</TableHead>}
                  <TableHead scope="col">{showCategory ? "Order in category" : "Display order"}</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map(({ id, title, category, order, publishedRevision, draftRevision, logo }) => {
                  const name = title?.en || title?.id || `Untitled ${singular}`;
                  return (
                    <TableRow key={id} data-state={selected.includes(id) ? "selected" : undefined}>
                      <TableCell>
                        <Checkbox aria-label={`Select ${name}`} checked={selected.includes(id)} disabled={pending}
                          onCheckedChange={(checked) => setSelection((current) => checked ? [...current, id] : current.filter((item) => item !== id))} />
                      </TableCell>
                      <TableHead scope="row" className={showCategory ? "whitespace-normal wrap-anywhere" : undefined}>
                        {logo ? (
                          <div className="flex items-center gap-3">
                            <div aria-hidden className="grid size-6 shrink-0 place-items-center">
                              {logo.light ? <Image src={logo.light} alt="" width={24} height={24}
                                className={`size-6 object-contain ${logo.dark ? "dark:hidden" : ""}`} />
                                : <span className="text-xs text-muted-foreground">{name[0]?.toUpperCase()}</span>}
                              {logo.dark && <Image src={logo.dark} alt="" width={24} height={24} className="hidden size-6 object-contain dark:block" />}
                            </div>
                            <span>{name}</span>
                          </div>
                        ) : name}
                      </TableHead>
                      {showCategory && <TableCell className="whitespace-normal wrap-anywhere">{category || "Uncategorized"}</TableCell>}
                      <TableCell>{order ?? 100}</TableCell>
                      <TableCell><AdminDocumentStatus published={Boolean(publishedRevision)} draft={Boolean(draftRevision)} /></TableCell>
                      <TableCell>
                        <Link href={`${basePath}/${encodeURIComponent(id)}`} aria-label={`Edit ${name}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}><PencilIcon aria-hidden /> Edit</Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {!visible.length && <TableRow><TableCell colSpan={showCategory ? 6 : 5} className="h-24 text-center text-muted-foreground">No {plural} found.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "item" : "items"} · Page {page + 1}
          </p>
          {pageCount > 1 && <Pagination className="m-0 w-auto">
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
          </Pagination>}
        </div>
        <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete {selected.length} {selected.length === 1 ? singular : plural}?</DialogTitle>
              <DialogDescription>This permanently removes the selected {plural} and their drafts from Sanity.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              <Button variant="destructive" disabled={!selected.length || pending} onClick={() => run("delete")}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
