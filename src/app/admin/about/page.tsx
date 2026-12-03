import { AdminNotice } from "../admin-notice";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { saveProfile } from "./actions";
import { profileWriteToken, readProfile } from "./profile-data";
import { ProfileForm } from "./profile-form";

export default async function AboutProfilePage({ searchParams }: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [profile, { saved }] = await Promise.all([readProfile().catch(() => null), searchParams]);

  return (
    <AdminShell title="About profile" description="Edit your name, photo, roles, and biography in English and Indonesian.">
      {saved === "1" && profile && <AdminNotice key={`notice-${profile._rev}`} successTitle="About profile saved." errorTitle="Could not save the profile." />}
      {profile ? (
        <ProfileForm key={`profile-form-${profile._rev}`} profile={profile} canSave={Boolean(profileWriteToken())} action={saveProfile.bind(null, profile._rev)} />
      ) : (
        <p role="alert" className="text-sm text-destructive">Could not load the published About profile. Check Sanity or reload to try again.</p>
      )}
    </AdminShell>
  );
}
