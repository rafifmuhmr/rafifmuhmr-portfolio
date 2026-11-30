import { ArrowRightUpIcon, DiplomaVerifiedIcon } from "@solar-icons/react/linear";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { IconTile } from "@/vendor/chanhdai/components/ui/icon-tile";
import { Separator } from "@/components/ui/separator";
import { Tag } from "@/vendor/chanhdai/components/ui/tag";

import type { RecognitionEntry } from "@/config/recognition";

import { getRecognitions } from "./get-recognitions";

export async function AboutRecognition() {
  const [t, recognitions] = await Promise.all([
    getTranslations("AboutDetails"),
    getRecognitions(),
  ]);
  const byIssuer = new Map<string, RecognitionEntry[]>();

  for (const entry of recognitions) {
    const entries = byIssuer.get(entry.issuer);
    if (entries) entries.push(entry);
    else byIssuer.set(entry.issuer, [entry]);
  }

  return (
    <section
      aria-labelledby="recognition-title"
      className="grid gap-8 py-6 sm:py-8 lg:grid-cols-3 lg:gap-x-6 lg:py-10"
    >
      <header className="space-y-3">
        <h2 id="recognition-title" className="text-xl font-semibold tracking-tight">
          {t("recognition")}{" "}
          <sup className="ml-0.5 text-xs font-medium tracking-normal text-muted-foreground">
            ({recognitions.length})
          </sup>
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("recognitionDescription")}</p>
      </header>
      <div className="min-w-0 lg:col-span-2">
        {recognitions.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">{t("recognitionEmpty")}</p>
        ) : (
          <ul className="flex flex-col gap-12">
            {Array.from(byIssuer, ([issuer, entries]) => {
              const logo = entries.find((entry) => entry.logo?.startsWith("https://"))?.logo ?? entries[0]?.logo;

              return (
                <li key={issuer} className="space-y-5">
                  <header className="group/recognition flex items-center gap-3">
                    {logo ? (
                      <Image
                        src={logo}
                        alt=""
                        width={24}
                        height={24}
                        className="size-6 shrink-0 object-contain opacity-60 grayscale transition-[filter,opacity] duration-300 group-hover/recognition:opacity-100 group-hover/recognition:grayscale-0 motion-reduce:transition-none"
                      />
                    ) : (
                      <IconTile aria-hidden><DiplomaVerifiedIcon className="size-4" /></IconTile>
                    )}
                    <h3 className="text-xl/6 font-medium">
                      {issuer}{" "}
                      <sup className="text-xs font-medium text-muted-foreground">({entries.length})</sup>
                    </h3>
                  </header>
                  <ul className="flex flex-col gap-4">
                    {entries.map(({ id, title, issued, tags, category, credentialUrl }) => {
                      const Row = credentialUrl ? "a" : "div";
                      const timeline = issued?.split(".").slice(-2).join(".");

                      return (
                        <li key={id} className="group/entry relative">
                          <span
                            aria-hidden
                            className="pointer-events-none absolute -bottom-3.5 left-3 top-6.5 w-4 border-l border-line group-last/entry:bottom-2.25 group-last/entry:rounded-bl-[8px] group-last/entry:border-b"
                          />
                          <Row
                            href={credentialUrl}
                            target={credentialUrl ? "_blank" : undefined}
                            rel={credentialUrl ? "noopener" : undefined}
                            className="relative isolate grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 before:pointer-events-none before:absolute before:-top-1 before:-bottom-1.5 before:-right-1 before:left-7 before:-z-10 before:rounded-lg before:transition-[background-color] before:ease-out [&[href]:hover]:before:bg-accent-muted focus-visible:outline-none focus-visible:before:bg-accent-muted focus-visible:before:inset-ring-2 focus-visible:before:inset-ring-ring/50"
                          >
                            <IconTile aria-hidden><DiplomaVerifiedIcon className="size-4" /></IconTile>
                            <h4 className="text-balance text-base font-medium">{title}</h4>
                            {credentialUrl && (
                              <span aria-hidden className="grid size-5 shrink-0 place-items-center text-muted-foreground">
                                <ArrowRightUpIcon className="size-3" />
                              </span>
                            )}
                            <div className="col-start-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                              <span>{t(`recognitionCategories.${category}`)}</span>
                              {timeline && (
                                <span className="inline-flex items-center gap-2 tabular-nums">
                                  <Separator render={<span />} orientation="vertical" className="data-vertical:h-4 data-vertical:self-center" aria-hidden />
                                  {timeline}
                                </span>
                              )}
                            </div>
                          </Row>
                          {tags.length > 0 && (
                            <ul className="flex flex-wrap gap-1.5 pt-3 pl-9">
                              {tags.map((tag) => (
                                <li key={tag} className="flex">
                                  <Tag className="rounded-md px-2 font-sans">{tag}</Tag>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
