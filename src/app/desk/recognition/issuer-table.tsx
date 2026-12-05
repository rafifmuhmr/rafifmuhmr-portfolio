"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, SearchIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminHeading } from "../admin-heading";
import { issuerPath } from "./recognition-issuers";

const pageSize = 10;

export type IssuerSummary = { key: string; name: string; logo?: string; count: number; searchText: string };

export function IssuerTable({ issuers, addAction }: { issuers: IssuerSummary[]; addAction: ReactNode }) {
  const [search, setSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const query = search.trim().toLowerCase();
  const filtered = issuers.filter(({ name, searchText }) => `${name || "No issuer"} ${searchText}`.toLowerCase().includes(query));

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <>
      <AdminHeading title="Recognition" description="Manage credentials by issuer." action={
        <div className="flex items-center gap-2 lg:gap-3">
          <InputGroup className="min-w-0 flex-1 lg:w-64">
            <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
            <InputGroupInput aria-label="Search issuers and credentials" placeholder="Search issuers or credentials…" value={search}
              onChange={(event) => { setSearch(event.target.value); setPageIndex(0); }} />
          </InputGroup>
          {addAction}
        </div>
      } />
      <div className="grid min-w-0 gap-4">
        <Card className="min-w-0">
          <CardContent>
            <Table className="min-w-[26rem]">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Issuer</TableHead>
                  <TableHead scope="col">Entries</TableHead>
                  <TableHead scope="col" className="w-[16%] whitespace-nowrap">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map(({ key, name, logo, count }) => (
                  <TableRow key={key}>
                    <TableHead scope="row" className="h-auto py-3">
                      <div className="flex items-center gap-3">
                        {logo ? <Image src={logo} alt="" width={24} height={24} className="size-6 shrink-0 object-contain" />
                          : <span aria-hidden className="grid size-6 shrink-0 place-items-center text-xs text-muted-foreground">{name[0]?.toUpperCase() ?? "–"}</span>}
                        {name || "No issuer"}
                      </div>
                    </TableHead>
                    <TableCell>{count}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Link href={issuerPath(key)} aria-label={`View entries for ${name || "No issuer"}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}>
                        View entries <ArrowRightIcon aria-hidden />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
                {!visible.length && <TableRow><TableCell colSpan={3} className="h-24 text-center text-muted-foreground">No issuers found.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "item" : "items"} · Page {page + 1}
          </p>
          {pageCount > 1 && <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPageIndex(page - 1)}>Previous</Button>
            <Button size="sm" variant="outline" disabled={page + 1 === pageCount} onClick={() => setPageIndex(page + 1)}>Next</Button>
          </div>}
        </div>
      </div>
    </>
  );
}
