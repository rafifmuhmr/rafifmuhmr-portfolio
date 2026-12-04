"use client";

import type { ReactNode } from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AdminHeading } from "../admin-heading";
import { AdminNotice } from "../admin-notice";
import { bulkProjectAction } from "./[id]/actions";
import type { ProjectSummary } from "./project-fields";
import { AdminDocumentStatus } from "../admin-document-status";
import Image from "next/image";
import Link from "next/link";
import { ChevronDownIcon, PencilIcon, SearchIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Intent = "publish" | "unpublish" | "delete";
const pageSize = 10;

export function ProjectsTable({ projects, canWrite, description, addProject }: {
  projects: ProjectSummary[];
  canWrite: boolean;
  description: string;
  addProject: ReactNode;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [selection, setSelection] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState<{ key: number; title: string; error?: string }>();
  const [pending, startTransition] = useTransition();
  const filtered = projects.filter(({ title, category, year }) =>
    [title, category, year].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const selected = visible.filter(({ id }) => selection.includes(id)).map(({ id }) => id);

  function changePage(index: number) {
    setPageIndex(index);
    setSelection([]);
  }

  function run(intent: Intent) {
    setConfirmDelete(false);
    startTransition(async () => {
      try {
        const result = await bulkProjectAction(intent, selected);
        const error = result.error || [
          result.changed > 0 && (result.failed || result.incomplete) ? `${result.changed} updated.` : "",
          result.failed ? `${result.failed} failed. Reload and try again.` : "",
          result.incomplete ? `${result.incomplete} need required fields or a unique slug before publishing.` : "",
        ].filter(Boolean).join(" ");
        const verb = { publish: "published", unpublish: "unpublished", delete: "deleted" }[intent];
        setNotice({ key: Date.now(), title: result.changed ? `${result.changed} ${result.changed === 1 ? "project" : "projects"} ${verb}.` : "No projects needed this action.", error });
        setSelection([]);
        if (result.changed) router.refresh();
      } catch {
        setNotice({ key: Date.now(), title: "", error: "Reload and try again." });
      }
    });
  }

  return (
    <>
      <AdminHeading title="Projects" description={description} action={
        <div className="flex items-center gap-2 lg:gap-3">
          <InputGroup className="min-w-0 flex-1 lg:w-64">
            <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
            <InputGroupInput aria-label="Search projects" placeholder="Search projects…" value={query} disabled={pending}
              onChange={(event) => { setQuery(event.target.value); changePage(0); }} />
          </InputGroup>
          {addProject}
        </div>
      } />
      <div className="grid min-w-0 gap-4">
        {notice && <AdminNotice key={notice.key} successTitle={notice.title} errorTitle="Could not complete the action." error={notice.error} />}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">{selected.length} selected · Select all applies to this page</p>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}
              disabled={!canWrite || !selected.length || pending} aria-label="Bulk project actions">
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
            <Table className="min-w-[36rem]">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="w-10">
                    <Checkbox aria-label="Select all projects on this page" checked={visible.length > 0 && selected.length === visible.length}
                      indeterminate={selected.length > 0 && selected.length < visible.length} disabled={!visible.length || pending}
                      onCheckedChange={(checked) => setSelection(checked ? visible.map(({ id }) => id) : [])} />
                  </TableHead>
                  <TableHead scope="col">Project</TableHead>
                  <TableHead scope="col">Category</TableHead>
                  <TableHead scope="col">Year</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!visible.length && <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No projects found.</TableCell></TableRow>}
                {visible.map((project) => (
                  <TableRow key={project.id} data-state={selected.includes(project.id) ? "selected" : undefined}>
                    <TableCell><Checkbox aria-label={`Select ${project.title || "untitled project"}`} checked={selected.includes(project.id)} disabled={pending}
                      onCheckedChange={(checked) => setSelection((ids) => checked ? [...ids, project.id] : ids.filter((id) => id !== project.id))} /></TableCell>
                    <TableHead scope="row" className="h-auto py-3">
                      <div className="flex items-center gap-3">
                          {project.coverUrl
                            ? <Image src={project.coverUrl} alt="" width={56} height={40} className="h-10 w-14 rounded-md object-cover" />
                            : <span aria-hidden className="h-10 w-14 rounded-md bg-muted" />}
                          <span>{project.title || "Untitled project"}</span>
                        </div>
                      </TableHead>
                      <TableCell>{project.category || "—"}</TableCell>
                      <TableCell>{project.year ?? "—"}</TableCell>
                      <TableCell><AdminDocumentStatus {...project} /></TableCell>
                      <TableCell>
                        <Link href={`/desk/projects/${encodeURIComponent(project.id)}`}
                          aria-label={`Edit ${project.title || "untitled project"}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}>
                          <PencilIcon aria-hidden /> Edit
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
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
              <DialogTitle>Delete {selected.length} {selected.length === 1 ? "project" : "projects"}?</DialogTitle>
              <DialogDescription>This permanently removes the selected projects and their drafts from Sanity.</DialogDescription>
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
