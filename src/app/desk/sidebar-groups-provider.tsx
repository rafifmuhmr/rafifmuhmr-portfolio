"use client";

import { createContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { AdminGroup } from "./admin-groups";

type ExpandedGroups = Partial<Record<AdminGroup["id"], { location: string; open: boolean }>>;

export const SidebarGroupsContext = createContext<{
  expanded: ExpandedGroups;
  setExpanded: Dispatch<SetStateAction<ExpandedGroups>>;
} | null>(null);

export function SidebarGroupsProvider({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState<ExpandedGroups>({});

  return <SidebarGroupsContext.Provider value={{ expanded, setExpanded }}>{children}</SidebarGroupsContext.Provider>;
}
