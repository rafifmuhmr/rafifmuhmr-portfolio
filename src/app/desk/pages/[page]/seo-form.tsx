"use client";

import { SeoNotice } from "./seo-notice";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { SeoFields } from "./seo-data";

const locales = ["en", "id"] as const;
const labels = { en: "English", id: "Indonesian" };

export function SeoForm({ initial, urls, siteName, action }: {
  initial: Record<(typeof locales)[number], SeoFields>;
  urls: Record<(typeof locales)[number], string>;
  siteName: string;
  action: (state: string, data: FormData) => Promise<string>;
}) {
  const [message, submit, pending] = useActionState(action, "");
  const [values, setValues] = useState(initial);

  return (
    <form action={submit} className="grid gap-6">
      <Tabs defaultValue="en" className="gap-4">
        <TabsList aria-label="SEO language">
          {locales.map((locale) => (
            <TabsTrigger key={locale} value={locale} type="button" className="px-3">{labels[locale]}</TabsTrigger>
          ))}
        </TabsList>
        {locales.map((locale) => (
          <TabsContent key={locale} value={locale} keepMounted>
            <div className="grid gap-x-6 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
              <label htmlFor={`seo-title-${locale}`} className="text-sm font-medium lg:col-span-2">SEO title</label>
              <div className="grid min-w-0 gap-4">
                <Input id={`seo-title-${locale}`} name={`${locale}.title`} maxLength={150} placeholder="Use page default" value={values[locale].title ?? ""} onChange={(event) => {
                  const title = event.target.value;
                  setValues((current) => ({ ...current, [locale]: { ...current[locale], title } }));
                }} />
                <label className="grid gap-2 text-sm font-medium">
                  SEO description
                  <Textarea name={`${locale}.description`} className="min-h-28" maxLength={500} placeholder="Use page default" value={values[locale].description ?? ""} onChange={(event) => {
                    const description = event.target.value;
                    setValues((current) => ({ ...current, [locale]: { ...current[locale], description } }));
                  }} />
                </label>
              </div>
              <Card className="mt-4 lg:mt-0">
                <CardHeader><CardTitle>Search preview</CardTitle></CardHeader>
                <CardContent className="grid gap-2 wrap-anywhere text-sm">
                  <div>
                    <p className="font-medium">{siteName}</p>
                    <p className="text-xs text-muted-foreground">{urls[locale]}</p>
                  </div>
                  <p className="line-clamp-2 text-lg font-medium text-blue-700 dark:text-blue-300">{values[locale].title?.trim() || "Default page title"}</p>
                  <p className="line-clamp-3 text-muted-foreground">{values[locale].description?.trim() || "Default page description"}</p>
                  <p className="border-t pt-3 text-xs text-muted-foreground">Search engines may display different text.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <div className="grid justify-items-start gap-2">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
        {!pending && message && <SeoNotice error={message} />}
      </div>
    </form>
  );
}
