"use client";

import { useEffect, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminGroups } from "./admin-groups";

import { useDeskHash } from "./use-desk-hash";

export function AdminContentTabs({ panels }: { panels: Record<string, ReactNode> }) {
  const hash = useDeskHash();
  const group = adminGroups.find(({ id, items }) =>
    id === hash || items.some(({ type }) => `content-${type}` === hash),
  );

  useEffect(() => {
    if (hash.startsWith("content-")) document.getElementById(hash)?.scrollIntoView({ block: "nearest" });
  }, [hash]);

  return (
    <Tabs value={group?.id ?? "portfolio"} className="gap-4" onValueChange={(value) => {
      window.history.pushState(null, "", `#${value}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }}>
      <TabsList aria-label="Content categories" className="h-auto! max-w-full flex-wrap justify-start">
        {adminGroups.map(({ id, title }) => (
          <TabsTrigger key={id} value={id} type="button" className="min-h-7 px-3">{title}</TabsTrigger>
        ))}
      </TabsList>
      {adminGroups.map(({ id }) => (
        <TabsContent key={id} value={id}>{panels[id]}</TabsContent>
      ))}
    </Tabs>
  );
}
