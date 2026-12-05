import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { readFaqs, faqWriteToken } from "./faq-data";
import { AdminOrderedTable } from "../admin-ordered-table";
import { bulkFaqAction } from "./actions";

export default async function FaqsPage() {
  await requireAdmin();
  const faqs = await readFaqs().catch(() => null);
  const addFaq = <Link href="/desk/faqs/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add FAQ</Link>;

  return faqs ? (
    <AdminShell><AdminOrderedTable entries={faqs.map((faq) => ({ ...faq, title: faq.question }))} addAction={addFaq} canWrite={Boolean(faqWriteToken())}
      singular="FAQ" plural="FAQs" columnLabel="Question" basePath="/desk/faqs"
      description="Manage the questions and answers displayed on your portfolio." bulkAction={bulkFaqAction} /></AdminShell>
  ) : (
    <AdminShell title="FAQs" description="Manage the questions and answers displayed on your portfolio." headingAction={addFaq}>
      <p role="alert" className="text-sm text-muted-foreground">Could not load FAQs from Sanity. Reload and try again.</p>
    </AdminShell>
  );
}
