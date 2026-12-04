import { redirect } from "next/navigation";
import { AdminShell } from "../../admin-shell";
import { getAdminSession } from "../../auth";
import UsernameForm from "./username-form";

export default async function UsernameFormPage() {
  const session = await getAdminSession();
  if (!session) redirect("/desk/login");

  return (
    <AdminShell title="Change username" description="Update the username used to sign in to your dashboard.">
      <div className="max-w-xl">
        <UsernameForm username={session.user.username ?? ""} />
      </div>
    </AdminShell>
  );
}
