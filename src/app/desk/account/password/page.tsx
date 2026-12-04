import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import PasswordForm from "./password-form";

export default async function PasswordFormPage() {
  await requireAdmin();

  return (
    <AdminShell title="Change password" description="Update the password used to sign in to your dashboard.">
      <div className="max-w-xl">
        <PasswordForm />
      </div>
    </AdminShell>
  );
}
