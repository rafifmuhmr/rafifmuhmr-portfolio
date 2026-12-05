"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AdminHeading } from "../admin-heading";
import { AdminNotice } from "../admin-notice";
import { bulkBlogAction, createBlogDraft } from "./actions";
import type { BlogSummary } from "./data";
import { AdminDocumentStatus } from "../admin-document-status";
import Image from "next/image";
import Link from "next/link";
import { ChevronDownIcon, PencilIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Intent = "publish" | "unpublish" | "delete";
const pageSize = 10;

export function BlogTable({ articles, canWrite }: { articles: BlogSummary[]; canWrite: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [selection, setSelection] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState<{ key: number; title: string; error?: string }>();
  const [pending, startTransition] = useTransition();
  const filtered = articles.filter(({ title, category, date }) =>
    [title?.en, title?.id, category?.en, category?.id, date].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const selected = visible.filter(({ _id }) => selection.includes(_id)).map(({ _id }) => _id);

  function changePage(index: number) {
    setPageIndex(index);
    setSelection([]);
  }

  function run(intent: Intent) {
    setConfirmDelete(false);
    startTransition(async () => {
      try {
        const result = await bulkBlogAction(intent, selected);
        const error = ("error" in result ? result.error : undefined) || [
          result.changed > 0 && (result.failed || result.incomplete) ? `${result.changed} updated.` : "",
          result.failed ? `${result.failed} failed. Reload and try again.` : "",
          result.incomplete ? `${result.incomplete} need complete content and cover details before publishing.` : "",
        ].filter(Boolean).join(" ");
        const verb = { publish: "published", unpublish: "unpublished", delete: "deleted" }[intent];
        setNotice({ key: Date.now(), title: result.changed ? `${result.changed} ${result.changed === 1 ? "article" : "articles"} ${verb}.` : "No articles needed this action.", error });
        setSelection([]);
        if (result.changed) router.refresh();
      } catch {
        setNotice({ key: Date.now(), title: "", error: "Reload and try again." });
      }
    });
  }

  function addArticle() {
    startTransition(async () => {
      try {
        const result = await createBlogDraft();
        if (result.id) {
          router.push(`/desk/blog/${encodeURIComponent(result.id)}`);
          return;
        }
        setNotice({ key: Date.now(), title: "", error: result.error });
      } catch {
        setNotice({ key: Date.now(), title: "", error: "Could not create the draft. Try again." });
      }
    });
  }

  return (
    <>
      <AdminHeading title="Blog articles" description="Manage articles in English and Indonesian." action={
        <div className="flex items-center gap-2 lg:gap-3">
          <InputGroup className="min-w-0 flex-1 lg:w-64">
            <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
            <InputGroupInput aria-label="Search articles" placeholder="Search articles…" value={query} disabled={pending}
              onChange={(event) => { setQuery(event.target.value); changePage(0); }} />
          </InputGroup>
          <Button size="sm" disabled={!canWrite || pending} onClick={addArticle}><PlusIcon aria-hidden /> New blog</Button>
        </div>
      } />
      <div className="grid min-w-0 gap-4">
        {notice && <AdminNotice key={notice.key} successTitle={notice.title} errorTitle="Could not complete the action." error={notice.error} />}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">{selected.length} selected · Select all applies to this page</p>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}
              disabled={!canWrite || !selected.length || pending} aria-label="Bulk article actions">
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
            <Table className="min-w-[44rem]">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="w-10">
                    <Checkbox aria-label="Select all articles on this page" checked={visible.length > 0 && selected.length === visible.length}
                      indeterminate={selected.length > 0 && selected.length < visible.length} disabled={!visible.length || pending}
                      onCheckedChange={(checked) => setSelection(checked ? visible.map(({ _id }) => _id) : [])} />
                  </TableHead>
                  <TableHead scope="col">Article</TableHead>
                  <TableHead scope="col">Category</TableHead>
                  <TableHead scope="col">Publication date</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col" className="w-[16%] whitespace-nowrap">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!visible.length && <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No articles found.</TableCell></TableRow>}
                {visible.map((article) => {
                  const title = article.title?.en || "Untitled article";
                  return (
                    <TableRow key={article._id} data-state={selected.includes(article._id) ? "selected" : undefined}>
                      <TableCell>
                        <Checkbox aria-label={`Select ${title}`} checked={selected.includes(article._id)} disabled={pending}
                          onCheckedChange={(checked) => setSelection((ids) => checked ? [...ids, article._id] : ids.filter((id) => id !== article._id))} />
                      </TableCell>
                      <TableHead scope="row" className="h-auto py-3 whitespace-normal">
                        <div className="flex items-center gap-3">
                          {article.coverUrl
                            ? <Image src={article.coverUrl} alt="" width={56} height={40}
                                className="h-10 w-14 shrink-0 rounded-md object-cover" />
                            : <span aria-hidden className="h-10 w-14 shrink-0 rounded-md bg-muted" />}
                          <span className="min-w-0 font-medium">{title}</span>
                        </div>
                      </TableHead>
                      <TableCell>{article.category?.en || "—"}</TableCell>
                      <TableCell>{article.date ? <time dateTime={article.date}>{article.date}</time> : "—"}</TableCell>
                      <TableCell><AdminDocumentStatus published={article.published} draft={article.draft} /></TableCell>
                      <TableCell>
                        <Link href={`/desk/blog/${encodeURIComponent(article._id)}`} aria-label={`Edit ${title}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}><PencilIcon aria-hidden /> Edit</Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
              </Table>
            </CardContent>
          </Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{filtered.length} {filtered.length === 1 ? "item" : "items"} · Page {page + 1}</p>
          {pageCount > 1 && <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 0 || pending} onClick={() => changePage(page - 1)}>Previous</Button>
            <Button size="sm" variant="outline" disabled={page + 1 === pageCount || pending} onClick={() => changePage(page + 1)}>Next</Button>
          </div>}
        </div>
        <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete {selected.length} {selected.length === 1 ? "article" : "articles"}?</DialogTitle>
              <DialogDescription>This permanently removes the selected articles and their drafts from Sanity.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => run("delete")}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
