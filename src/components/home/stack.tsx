import {getTranslations} from "next-intl/server";
import {getStack} from "./get-stack";
import {StackRows} from "./stack-rows";
import { stackGroups as categories } from "@/config/stack";

export async function Stack() {
  const [t, stackGroups] = await Promise.all([getTranslations("Stack"), getStack()]);
  return (
    <section id="stack" aria-labelledby="stack-title" className="min-w-0 py-6 sm:py-8 lg:py-10">
      <header className="mb-8 space-y-3">
        <h2 id="stack-title" className="text-xl font-semibold tracking-tight">{t("title")}</h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("description")}</p>
      </header>
      <StackRows groups={stackGroups} labels={Object.fromEntries(categories.map(({ key }) => [key, t(`categories.${key}`)]))} />
    </section>
  );
}
