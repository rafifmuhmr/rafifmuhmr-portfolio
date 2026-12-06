"use client";

import { useActionState, useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { StackRows } from "@/components/home/stack-rows";
import { SortableList } from "@/components/sortable-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { stackGroups } from "@/config/stack";
import type { StackCategory } from "@/lib/stack";
import { AdminNotice } from "../admin-notice";
import type { StackDocument } from "./data";

type Result = { error: string };
type Tool = { id: string; name: string; href: string; icon?: string };

const iconOptions = stackGroups.flatMap(({ items }) => items.map(({ icon, name }) => ({ value: icon, label: name })));

export function StackForm({ groups, labels, canSave, action }: {
  groups: StackDocument["groups"];
  labels: Record<string, string>;
  canSave: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
  const [entries, setEntries] = useState(() => groups.map((group) => ({
    id: group._key,
    key: group.key,
    items: group.items.map<Tool>(({ _key, name, href, icon }) => ({ id: _key, name, href, icon })),
  })));
  const [activeId, setActiveId] = useState(entries[0]?.id);
  const [result, submit, pending] = useActionState(action, null);
  const active = entries.find(({ id }) => id === activeId) ?? entries[0];
  const unused = stackGroups.filter(({ key }) => !entries.some((group) => group.key === key));

  function updateActive(changes: { key?: StackCategory; items?: Tool[] }) {
    setEntries((current) => current.map((entry) => entry.id === active?.id ? { ...entry, ...changes } : entry));
  }

  function addCategory() {
    const category = unused[0];
    if (!category) return;
    const id = crypto.randomUUID();
    setEntries([...entries, { id, key: category.key, items: [] }]);
    setActiveId(id);
  }

  const payload = entries.map(({ id, key, items }) => ({
    _key: id, key, items: items.map(({ id, ...tool }) => ({ _key: id, ...tool })),
  }));

  return (
    <form action={submit} className="grid max-w-6xl min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      {result && !pending && <AdminNotice error={result.error} successTitle="Tech stack saved." errorTitle="Could not save Tech stack." />}
      <input type="hidden" name="groups" value={JSON.stringify(payload)} />
      <fieldset disabled={pending} className="grid min-w-0 gap-6">
        <section className="grid gap-2" aria-labelledby="stack-categories">
          <h2 id="stack-categories" className="text-sm font-medium">Categories</h2>
          <SortableList items={entries} onReorder={setEntries} label="Category order" getLabel={({ key }) => labels[key]}
            renderItem={({ id, key }) => (
              <div className="flex min-w-0 items-center gap-2">
                <Button type="button" variant={active?.id === id ? "secondary" : "ghost"} aria-pressed={active?.id === id}
                  className="min-w-0 flex-1 justify-start" onClick={() => setActiveId(id)}>{labels[key]}</Button>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${labels[key]} category`}
                  onClick={() => setEntries(entries.filter((entry) => entry.id !== id))}><XIcon /></Button>
              </div>
            )} />
          <Button type="button" variant="outline" onClick={addCategory} disabled={!unused.length}><PlusIcon /> Add category</Button>
        </section>

        {active && <Card key={active.id}>
          <CardHeader><CardTitle>{labels[active.key]} tools</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="stack-category">Category</Label>
              <Select value={active.key} items={[{ value: active.key, label: labels[active.key] }, ...unused.map(({ key }) => ({ value: key, label: labels[key] }))]}
                onValueChange={(key) => key && updateActive({ key })}>
                <SelectTrigger id="stack-category" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{[active, ...unused].map(({ key }) => <SelectItem key={key} value={key}>{labels[key]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <SortableList items={active.items} onReorder={(items) => updateActive({ items })} label="Tool order"
              getLabel={({ name }) => name || "Untitled tool"}
              renderItem={(item, { index }) => {
                const updateTool = (changes: Partial<Tool>) => updateActive({ items: active.items.map((tool) =>
                  tool.id === item.id ? { ...tool, ...changes } : tool) });
                return (
                  <div className="grid min-w-0 gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor={`tool-${item.id}`}>Tool {index + 1}</Label>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${item.name || `tool ${index + 1}`}`}
                        onClick={() => updateActive({ items: active.items.filter(({ id }) => id !== item.id) })}><XIcon /></Button>
                    </div>
                    <Input id={`tool-${item.id}`} placeholder="Tool name" maxLength={120} value={item.name}
                      onChange={(event) => updateTool({ name: event.target.value })} />
                    <Input aria-label={`Tool ${index + 1} website`} type="url" placeholder="https://example.com" maxLength={2048} value={item.href}
                      onChange={(event) => updateTool({ href: event.target.value })} />
                    <Select value={item.icon || ""} items={[{ value: "", label: "No icon" }, ...iconOptions]}
                      onValueChange={(icon) => updateTool({ icon: icon ?? undefined })}>
                      <SelectTrigger aria-label={`Tool ${index + 1} icon`} className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No icon</SelectItem>
                        {iconOptions.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                );
              }} />
            <Button type="button" variant="outline" onClick={() => updateActive({
              items: [...active.items, { id: crypto.randomUUID(), name: "", href: "" }],
            })}><PlusIcon /> Add tool</Button>
          </CardContent>
        </Card>}

        <div className="grid gap-2">
          <Button className="justify-self-start" type="submit" disabled={!canSave || pending}>{pending ? "Saving…" : "Save changes"}</Button>
          {!canSave && <p className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
        </div>
      </fieldset>

      <Card className="min-w-0">
        <CardHeader><CardTitle>Stack preview</CardTitle></CardHeader>
        <CardContent><StackRows groups={entries} labels={labels} compact /></CardContent>
      </Card>
    </form>
  );
}
