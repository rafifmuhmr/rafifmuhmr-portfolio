"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { SortableList } from "@/components/sortable-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProjectItemList({ name, label, values }: { name: string; label: string; values?: string[] }) {
  const [items, setItems] = useState(() => (values ?? []).map((value, index) => ({ id: String(index), value })));

  return (
    <section className="grid gap-2" aria-labelledby={`${name}-label`}>
      <h2 id={`${name}-label`} className="text-sm font-medium">{label}</h2>
      {items.length > 0 && <SortableList items={items} onReorder={setItems} label={label}
        getLabel={({ value }) => value || "Item"}
        renderItem={(item, { index }) => (
          <div className="flex min-w-0 items-center gap-2">
            <Input aria-label={`${label} item ${index + 1}`} name={name} value={item.value}
              onChange={(event) => {
                const value = event.target.value;
                setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, value } : entry));
              }} />
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${label.toLowerCase()} item ${index + 1}`}
              onClick={() => setItems((current) => current.filter(({ id }) => id !== item.id))}>
              <XIcon aria-hidden />
            </Button>
          </div>
        )} />}
      <Button type="button" variant="outline" onClick={() => {
        const id = crypto.randomUUID();
        setItems((current) => [...current, { id, value: "" }]);
      }}><PlusIcon aria-hidden /> Add item</Button>
    </section>
  );
}
