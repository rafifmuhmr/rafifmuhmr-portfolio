import { AdminNotice } from "../../admin-notice";

export function SeoNotice({ error }: { error?: string }) {
  return <AdminNotice error={error} successTitle="SEO settings saved." errorTitle="Could not save SEO settings." />;
}
