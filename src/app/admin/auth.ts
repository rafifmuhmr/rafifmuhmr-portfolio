import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminAuth } from "@/lib/admin/config";

let adminAuth: ReturnType<typeof createAdminAuth> | undefined;

export function getAdminAuth() {
  return adminAuth ??= createAdminAuth();
}

export async function requireAdmin() {
  const requestHeaders = await headers();
  try {
    const { auth, ownerUsername } = getAdminAuth();
    const session = await auth.api.getSession({ headers: requestHeaders });
    if (session?.user.username === ownerUsername && session.user.twoFactorEnabled === true) {
      return session.user.id;
    }
  } catch {
    console.error("Admin session verification failed");
  }
  redirect("/admin/login");
}
