"use client";

import { Copy, Ellipsis, Files, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useActionState, useState } from "react";
import { AttachmentChip } from "@/components/attachment-chip";
import { DropZone } from "@/components/drop-zone";
import { AdminSavedImage } from "../admin-saved-image";
import { SortableList } from "@/components/sortable-list";
import { getRoleOrder, roleLabelMaxLength } from "@/lib/about-roles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FullBiographyPreview } from "@/components/full-biography-preview";
import { biographyToEditor, readBiographyDocument } from "@/lib/about-biography";
import { BiographyEditor } from "./biography-editor";
import { useImageAttachment } from "../use-image-attachment";
import { AdminNotice } from "../admin-notice";
import { photoMaxBytes, profileFields, profileLocales, type Profile, type ProfileField, type ProfileLocale } from "./profile-fields";

type SaveResult = { error: string } | null;

export function ProfileForm({ profile, canSave, action }: {
  profile: Profile;
  canSave: boolean;
  action: (previous: SaveResult, data: FormData) => Promise<SaveResult>;
}) {
  const [name, setName] = useState(profile.name ?? "");
  const [copy, setCopy] = useState(() => Object.fromEntries(profileFields.flatMap(({ key }) =>
    profileLocales.map((locale) => [`${key}.${locale}`, readBiographyDocument(profile.fullBiography?.[key]?.[locale]) ?? biographyToEditor(profile.biography?.[key]?.[locale], profile[key]?.[locale] ?? "")]),
  )));
  const [locale, setLocale] = useState<ProfileLocale>("en");
  const [section, setSection] = useState<ProfileField>("intro");
  const activeField = `${section}.${locale}`;
  const activeTitle = profileFields.find(({ key }) => key === section)?.label ?? "Biography";
  const [roles, setRoles] = useState(() => profile.roles?.length
    ? profile.roles.map(({ _key, en, id }) => ({ id: _key, labels: { en, id } }))
    : getRoleOrder(profile.roleOrder).map((id) => ({
      id,
      labels: { en: profile[id]?.en ?? "", id: profile[id]?.id ?? "" },
    })));
  const [clipboardNotice, setClipboardNotice] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const attachment = useImageAttachment(photo);
  const { previewUrl } = attachment;
  const [result, submit, pending] = useActionState(async (previous: SaveResult, data: FormData) => {
    const incompleteLocale = profileLocales.find((language) => roles.some(({ labels }) => !labels[language].trim()));
    if (incompleteLocale) {
      setLocale(incompleteLocale);
      return { error: `Enter every role in ${incompleteLocale === "en" ? "English" : "Indonesian"}.` };
    }
    if (photo && !previewUrl) return { error: "Wait for the photo preview or select the photo again." };
    if (photo && photo.size > photoMaxBytes) return { error: "Choose a photo up to 5 MB." };
    const encoder = new TextEncoder();
    let bytes = photo?.size ?? 0;
    for (const value of data.values()) {
      if (typeof value === "string") bytes += encoder.encode(value).length;
    }
    if (bytes > 5_900_000) return { error: "Use smaller biography images or a smaller profile photo." };
    if (photo) data.set("photo", photo);
    else if (removePhoto) data.set("removePhoto", "1");
    return action(previous, data);
  }, null);

  return (
    <form action={submit} className="grid w-full min-w-0 max-w-[60rem] items-start gap-6 2xl:max-w-[83.5rem] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
      {result && !pending && <AdminNotice error={result.error} successTitle="About profile saved." errorTitle="Could not save the profile." />}
      <div className="grid min-w-0 gap-6">
        <p role="status" className="sr-only">{clipboardNotice}</p>
        <div className="grid gap-2">
          <Label htmlFor="profile-name">Full name</Label>
          <Input id="profile-name" name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={120} />
        </div>
        <div className="grid gap-2">
          <p id="profile-photo-label" className="text-sm font-medium">Profile photo</p>
          <AdminSavedImage url={profile.photoUrl} label="Profile photo" removed={removePhoto} hasFile={Boolean(photo)}
            disabled={!canSave || pending} onRemoveChange={setRemovePhoto}>
            <DropZone
              role="group"
              aria-labelledby="profile-photo-label"
              accept="image/jpeg,image/png,image/webp"
              maxSize={photoMaxBytes}
              maxFiles={1}
              multiple={false}
              disabled={!canSave || pending}
              renderFile={({ file }, { onRemove }) => (
                <AttachmentChip
                  name={file.name}
                  title={file.name}
                  size={file.size}
                  type={file.type}
                  {...attachment}
                  onRemove={pending ? undefined : onRemove}
                />
              )}
              onFilesChange={([selected]) => setPhoto(selected ?? null)}
            />
          </AdminSavedImage>
          <p className="text-sm text-muted-foreground">JPG, PNG, or WebP up to 5 MB.</p>
        </div>
        {roles.map(({ id, labels }) => (
          <div key={id} hidden>
            <input type="hidden" name="roleOrder" value={id} />
            {profileLocales.map((language) => (
              <input key={language} type="hidden" name={`role.${id}.${language}`} value={labels[language]} />
            ))}
          </div>
        ))}
        {Object.entries(copy).map(([field, document]) => (
          <input key={field} type="hidden" name={field} value={JSON.stringify(document)} />
        ))}
        <Tabs value={locale} onValueChange={setLocale} className="min-w-0 gap-4">
          <TabsList aria-label="Profile language">
            {profileLocales.map((language) => (
              <TabsTrigger key={language} value={language} type="button" className="px-3">
                {language === "en" ? "English" : "Indonesian"}
              </TabsTrigger>
            ))}
          </TabsList>
          {profileLocales.map((language) => (
            <TabsContent key={language} value={language}>
              <div className="grid min-w-0 gap-6">
                <div className="grid gap-2">
                  <p className="text-sm font-medium">Roles</p>
                  <p className="text-sm text-muted-foreground">Drag to reorder roles in both languages.</p>
                  <SortableList
                    items={roles}
                    onReorder={setRoles}
                    label={language === "en" ? "English roles" : "Indonesian roles"}
                    getLabel={({ labels }) => labels[language] || "new role"}
                    className="rounded-xl border bg-card p-1.5 [&_li>div]:gap-1.5 [&_li>div]:rounded-lg [&_li>div]:border-0 [&_li>div]:bg-transparent [&_li>div]:py-0 [&_li>div]:pr-1.5 [&_li>div>span.tabular-nums]:hidden"
                    renderItem={({ id, labels }, { index }) => (
                      <div className="flex items-center gap-2">
                        <Input
                          lang={language}
                          aria-label={`Role ${index + 1} (${language.toUpperCase()})`}
                          value={labels[language]}
                          onChange={(event) => {
                            const value = event.target.value;
                            setRoles((current) => current.map((role) => role.id === id
                              ? { ...role, labels: { ...role.labels, [language]: value } }
                              : role));
                          }}
                          maxLength={roleLabelMaxLength}
                        />
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button type="button" variant="ghost" size="icon-sm" />}
                            aria-label={`Actions for role ${index + 1} (${language.toUpperCase()})`}
                          >
                            <Ellipsis />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem
                              disabled={!labels[language].trim()}
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(labels[language]);
                                  setClipboardNotice(`Role ${index + 1} (${language.toUpperCase()}) copied.`);
                                } catch {
                                  setClipboardNotice("Could not copy the role.");
                                }
                              }}
                            >
                              <Copy /> Copy
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              const duplicate = { id: crypto.randomUUID(), labels: { ...labels } };
                              setRoles((current) => current.flatMap((role) => role.id === id ? [role, duplicate] : [role]));
                            }}>
                              <Files /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              disabled={roles.length === 1}
                              onClick={() => setRoles((current) => current.filter((role) => role.id !== id))}
                            >
                              <Trash2 /> Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )}
                  />
                  <Button type="button" variant="outline" onClick={() => {
                    const role = { id: crypto.randomUUID(), labels: { en: "", id: "" } };
                    setRoles((current) => [...current, role]);
                  }}>
                    <Plus /> Add item
                  </Button>
                </div>
                {locale === language && (
                  <section aria-labelledby={`biography-heading-${language}`} className="grid min-w-0 gap-3">
                    <h2 id={`biography-heading-${language}`} className="font-medium">Biography</h2>
                    <Tabs value={section} onValueChange={setSection} className="min-w-0 gap-3">
                      <TabsList aria-label="Biography section" className="h-auto! max-w-full flex-wrap justify-start">
                        {profileFields.map(({ key, label }) => (
                          <TabsTrigger key={key} value={key} type="button" className="min-h-7 px-2">{label}</TabsTrigger>
                        ))}
                      </TabsList>
                      {profileFields.map(({ key }) => (
                        <TabsContent key={key} value={key}>
                          {section === key && (
                            <BiographyEditor key={activeField} title={activeTitle}
                              language={language === "en" ? "English" : "Indonesian"}
                              document={copy[activeField]}
                              onChange={(document) => setCopy((current) => ({ ...current, [activeField]: document }))} />
                          )}
                        </TabsContent>
                      ))}
                    </Tabs>
                  </section>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
        {!canSave && <p className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
        <div><Button type="submit" disabled={!canSave || pending || attachment.status !== "ready"}>{pending ? "Saving…" : "Save changes"}</Button></div>
      </div>
      <Card className="2xl:sticky 2xl:top-6">
        <CardHeader>
          <CardTitle>Profile preview</CardTitle>

        </CardHeader>
        <CardContent className="grid min-w-0 gap-4 wrap-break-word">
          <Image src={previewUrl || (!removePhoto && profile.photoUrl) || "/images/rafifmuhmr-pp.png"} alt="" width={76} height={76} unoptimized className="size-19 rounded-xl object-cover" />
          <p className="text-xl font-semibold">{name}</p>
          <ul className="text-sm text-muted-foreground">
            {roles.map(({ id, labels }) => <li key={id}>{labels[locale]}</li>)}
          </ul>
          {profileFields.map(({ key }) => (
            <div key={key} lang={locale} className="space-y-2 text-sm text-muted-foreground">
              <FullBiographyPreview document={copy[`${key}.${locale}`]} />
            </div>
          ))}
        </CardContent>
      </Card>
    </form>
  );
}
