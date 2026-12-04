"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminGroups } from "./admin-groups";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);

  return () => window.removeEventListener("hashchange", onChange);
}

const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

export function AdminContentTabs({ panels }: { panels: Record<string, ReactNode> }) {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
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
      <TabsList aria-label="Published content groups">
        {adminGroups.map(({ id, title }) => (
          <TabsTrigger key={id} value={id} type="button" className="px-3">{title}</TabsTrigger>
        ))}
      </TabsList>
      {adminGroups.map(({ id }) => (
        <TabsContent key={id} value={id}>{panels[id]}</TabsContent>
      ))}
    </Tabs>
  );
}
