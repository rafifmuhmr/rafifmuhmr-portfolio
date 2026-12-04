import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminAuth } from "@/lib/admin/config";

let adminAuth: ReturnType<typeof createAdminAuth> | undefined;

export function getAdminAuth() {
  return adminAuth ??= createAdminAuth();
}

export const getAdminSession = cache(async () => {
  try {
    const { auth, findOwner } = getAdminAuth();
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user.twoFactorEnabled === true && (await findOwner())?.id === session.user.id) {
      return session;
    }
  } catch {
    console.error("Admin session verification failed");
  }
  return null;
});

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/desk/login");
  return session.user.id;
}
